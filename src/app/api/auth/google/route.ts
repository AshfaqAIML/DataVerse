import { NextResponse, NextRequest } from "next/server";
import {
  GOOGLE_STATE_COOKIE,
  GOOGLE_STATE_TTL_SECONDS,
  generateState,
  googleOAuthConfigured,
  googleRedirectUri,
  requestOrigin,
} from "@/auth/google";

/**
 * GET /api/auth/google — initiate Google sign-in.
 *
 * Generates a random `state`, stores it in a short-lived httpOnly cookie
 * and carries it in the consent URL; the callback verifies the pair, which
 * is what makes the redirect flow CSRF-proof. When credentials are not
 * configured we bounce back to the home route with an `authError` flag so
 * the UI can surface a friendly message instead of crashing.
 *
 * (Sign-in only: access_type=online and prompt=select_account — we mint
 * our own session, so no offline refresh tokens are requested.)
 */
export async function GET(req: NextRequest) {
  // Origin-first (proxy headers, see requestOrigin): redirects and the OAuth
  // callback URI always match the host the browser actually used (production,
  // preview, localhost) — never a stale env value or the server bind address.
  const base = requestOrigin(req);
  if (!googleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/?authError=google_not_configured", base));
  }

  const state = generateState();
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(requestOrigin(req)),
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });

  const res = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  res.cookies.set({
    name: GOOGLE_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GOOGLE_STATE_TTL_SECONDS,
  });
  return res;
}
