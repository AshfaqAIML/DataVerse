import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { generateToken } from "./password";

/**
 * Google sign-in — the authorization-code flow, shared by
 * /api/auth/google (initiation) and /api/auth/google/callback (return).
 *
 * Security properties:
 *  - CSRF: the initiation route stores a random `state` in a short-lived
 *    httpOnly cookie; the callback rejects any request whose `state`
 *    parameter does not match it (constant-time compare).
 *  - Account takeover guard: a Google identity is only accepted when
 *    Google reports the email as verified, and Google-only accounts get a
 *    non-scrypt passwordHash sentinel — verifyPassword() fails closed on
 *    it, so password login can never succeed for them.
 *  - Secrets stay server-side: GOOGLE_CLIENT_ID/SECRET are read from the
 *    environment here, never sent to the browser. Errors thrown by the
 *    helpers never embed the authorization code or tokens, so logs stay
 *    clean.
 */

/** Error type for flow failures; the message is log-safe (no codes/tokens). */
export class GoogleOAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleOAuthError";
  }
}

export const GOOGLE_STATE_COOKIE = "dva_google_state";
export const GOOGLE_STATE_TTL_SECONDS = 600; // 10 minutes — enough for the consent round-trip

export type GoogleTokens = { accessToken: string; expiresIn: number };

export type GoogleProfile = {
  sub: string; // Google's stable account id (never reuse emails as keys)
  email: string;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
};

export function googleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** Where Google should send the user back (origin-first).
 *
 * The URI is derived from the origin actually serving the request, so the
 * production domain, preview deployments and localhost each redirect to
 * their own registered callback — stale env values can no longer break the
 * flow with a redirect_uri_mismatch. GOOGLE_REDIRECT_URI remains available
 * as an explicit override (exotic proxy setups); NEXT_PUBLIC_APP_URL is the
 * last resort for non-request contexts (tooling, unit tests).
 */
export function googleRedirectUri(origin?: string): string {
  if (origin) return `${origin}/api/auth/google/callback`;
  return (
    process.env.GOOGLE_REDIRECT_URI ??
    `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/auth/google/callback`
  );
}

/**
 * Structural request type — keeps requestOrigin unit-testable without
 * importing next/server.
 */
export type OriginRequest = {
  headers: { get(name: string): string | null };
  nextUrl: { origin: string };
};

/**
 * The public origin a request was actually served for.
 *
 * Prefer proxy headers over `req.nextUrl.origin`: behind Vercel (and on the
 * standalone server in general) nextUrl can resolve to the bind address
 * (e.g. http://0.0.0.0:3100) instead of the host the browser used, which
 * would mint OAuth redirects and auth redirects for the wrong origin.
 *
 *  - `x-forwarded-host` / `x-forwarded-proto` (set by Vercel and most proxies)
 *  - `host` header for direct access
 *  - sensible protocol default (http only for loopback hosts)
 */
export function requestOrigin(req: OriginRequest): string {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "")
    .split(",")[0]
    .trim();
  if (!host) return req.nextUrl.origin;
  const isLoopback = /(^|\.)(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|$)/.test(host);
  const proto =
    (req.headers.get("x-forwarded-proto") ?? "").split(",")[0].trim() ||
    (isLoopback ? "http" : "https");
  return `${proto}://${host}`;
}

export function generateState(): string {
  return generateToken(24);
}

/** Constant-time comparison of the state token against its cookie twin. */
export function statesMatch(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/** Every outbound call to Google is timeout-bounded. */
async function googleFetch(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
}

/** Step 1 — exchange the one-time authorization code for an access token. */
export async function exchangeCodeForTokens(code: string, redirectUri: string): Promise<GoogleTokens> {
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });
  const res = await googleFetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) {
    // Status only — never echo the code, the body, or credentials.
    throw new GoogleOAuthError(`token_exchange_failed_${res.status}`);
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new GoogleOAuthError("token_exchange_malformed");
  return { accessToken: data.access_token, expiresIn: data.expires_in ?? 0 };
}

/** Step 2 — read the verified profile from Google's userinfo endpoint. */
export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const res = await googleFetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new GoogleOAuthError(`userinfo_failed_${res.status}`);
  const p = (await res.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean | string; // Google may send "true"/"false"
    name?: string;
    picture?: string;
  };
  if (!p.sub || !p.email) throw new GoogleOAuthError("profile_incomplete");
  return {
    sub: p.sub,
    email: p.email.toLowerCase(),
    emailVerified: p.email_verified === true || p.email_verified === "true",
    name: p.name ?? null,
    picture: p.picture ?? null,
  };
}

/**
 * Password sentinel for Google-only accounts. verifyPassword() fails
 * closed on anything that is not a six-part scrypt string, so no password
 * can ever validate against it — the account is reachable only via Google.
 */
export const OAUTH_PASSWORD_SENTINEL = "!google-oauth";

export type GoogleLoginResult =
  | { ok: true; userId: string; created: boolean }
  | { ok: false; reason: "account_inactive" | "roles_missing" };

/**
 * Step 3 — find or create the local account for a verified Google profile.
 *
 * An existing ACTIVE account with the same email is linked (Google has
 * verified ownership of that address); a new email provisions a STUDENT
 * account. Profile fields are only set at creation — later sign-ins never
 * overwrite a learner's chosen name or avatar.
 */
export async function loginWithGoogle(profile: GoogleProfile): Promise<GoogleLoginResult> {
  const studentRole = await db.role.findUnique({ where: { key: "STUDENT" } });
  if (!studentRole) return { ok: false, reason: "roles_missing" };

  const existing = await db.user.findUnique({ where: { email: profile.email } });
  if (existing) {
    if (existing.status !== "ACTIVE") return { ok: false, reason: "account_inactive" };
    return { ok: true, userId: existing.id, created: false };
  }

  const fallbackName =
    profile.email.split("@")[0].replace(/[^a-z0-9._-]+/gi, " ").trim() || "New Learner";
  try {
    const user = await db.user.create({
      data: {
        email: profile.email,
        name: profile.name?.trim() || fallbackName,
        avatarUrl: profile.picture,
        passwordHash: OAUTH_PASSWORD_SENTINEL,
        roleId: studentRole.id,
      },
    });
    return { ok: true, userId: user.id, created: true };
  } catch (err) {
    // Lost a creation race on the unique email — the winner exists now.
    if ((err as { code?: string }).code === "P2002") {
      const winner = await db.user.findUnique({ where: { email: profile.email } });
      if (winner && winner.status === "ACTIVE") return { ok: true, userId: winner.id, created: false };
      if (winner) return { ok: false, reason: "account_inactive" };
    }
    throw err;
  }
}
