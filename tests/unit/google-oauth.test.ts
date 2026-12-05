import "../__setup";
import { describe, expect, test, mock, beforeEach, afterAll } from "bun:test";
import {
  exchangeCodeForTokens,
  fetchGoogleProfile,
  generateState,
  googleOAuthConfigured,
  googleRedirectUri,
  loginWithGoogle,
  OAUTH_PASSWORD_SENTINEL,
  requestOrigin,
  statesMatch,
  GoogleOAuthError,
  type GoogleProfile,
} from "@/auth/google";
import { verifyPassword } from "@/auth/password";
import { db } from "@/lib/db";
import { ensureRoles } from "../helpers";

/* ------------------------------------------------------------------ */
/* statesMatch — the CSRF gate                                         */
/* ------------------------------------------------------------------ */

describe("google state comparison", () => {
  test("identical tokens match", () => {
    const s = generateState();
    expect(statesMatch(s, s)).toBe(true);
  });

  test("different tokens of equal length do not match", () => {
    const a = "AAAAAAAAAAAAAAAAAAAAAAAAAAAA";
    const b = "BBBBBBBBBBBBBBBBBBBBBBBBBBBB";
    expect(statesMatch(a, b)).toBe(false);
  });

  test("different lengths, empty strings and undefined all fail closed", () => {
    expect(statesMatch("short", "longer-token-value")).toBe(false);
    expect(statesMatch("", "")).toBe(false);
    expect(statesMatch(undefined, "x")).toBe(false);
    expect(statesMatch("x", undefined)).toBe(false);
    expect(statesMatch(undefined, undefined)).toBe(false);
  });

  test("generateState is url-safe and unique", () => {
    const set = new Set(Array.from({ length: 50 }, () => generateState()));
    expect(set.size).toBe(50);
    for (const s of set) expect(s).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

/* ------------------------------------------------------------------ */
/* token exchange + userinfo — fetch mocked, nothing leaves the box    */
/* ------------------------------------------------------------------ */

const realFetch = globalThis.fetch;

describe("exchangeCodeForTokens (mocked fetch)", () => {
  beforeEach(() => {
    globalThis.fetch = mock(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url === "https://oauth2.googleapis.com/token") {
        const body = String(init?.body ?? "");
        if (!body.includes("grant_type=authorization_code")) {
          return new Response("{}", { status: 400 });
        }
        // echo nothing sensitive — just succeed
        return new Response(JSON.stringify({ access_token: "at_test_123", expires_in: 3599 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("{}", { status: 500 });
    }) as unknown as typeof fetch;
  });
  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  test("returns the access token on success", async () => {
    const tokens = await exchangeCodeForTokens("one-time-code", "http://localhost:3000/api/auth/google/callback");
    expect(tokens.accessToken).toBe("at_test_123");
    expect(tokens.expiresIn).toBe(3599);
  });
});

describe("exchangeCodeForTokens failure paths (mocked fetch)", () => {
  beforeEach(() => {
    globalThis.fetch = mock(async () =>
      new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 })
    ) as unknown as typeof fetch;
  });
  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  test("a rejected grant throws a log-safe GoogleOAuthError (no code, no body)", async () => {
    try {
      await exchangeCodeForTokens("SECRET-CODE", "http://localhost:3000/cb");
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(GoogleOAuthError);
      const msg = (err as Error).message;
      expect(msg).toBe("token_exchange_failed_400");
      expect(msg).not.toContain("SECRET-CODE");
      expect(msg).not.toContain("invalid_grant");
    }
  });
});

describe("fetchGoogleProfile (mocked fetch)", () => {
  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  test("maps the verified profile and lowercases the email", async () => {
    globalThis.fetch = mock(async () =>
      new Response(
        JSON.stringify({
          sub: "1035479913",
          email: "Ada.Lovelace@Example.com",
          email_verified: true,
          name: "Ada Lovelace",
          picture: "https://lh3.googleusercontent.com/a/ada",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    ) as unknown as typeof fetch;
    const p = await fetchGoogleProfile("at_x");
    expect(p.email).toBe("ada.lovelace@example.com");
    expect(p.emailVerified).toBe(true);
    expect(p.sub).toBe("1035479913");
    expect(p.name).toBe("Ada Lovelace");
  });

  test("accepts Google's string-form email_verified", async () => {
    globalThis.fetch = mock(async () =>
      new Response(
        JSON.stringify({ sub: "1", email: "x@y.z", email_verified: "true" }),
        { status: 200 }
      )
    ) as unknown as typeof fetch;
    expect((await fetchGoogleProfile("at_x")).emailVerified).toBe(true);
  });

  test("a profile without an email fails closed", async () => {
    globalThis.fetch = mock(async () =>
      new Response(JSON.stringify({ sub: "1" }), { status: 200 })
    ) as unknown as typeof fetch;
    try {
      await fetchGoogleProfile("at_x");
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(GoogleOAuthError);
      expect((err as Error).message).toBe("profile_incomplete");
    }
  });
});

/* ------------------------------------------------------------------ */
/* loginWithGoogle — real test DB (roles seeded, unique emails)        */
/* ------------------------------------------------------------------ */

const profileOf = (email: string, name: string | null = null): GoogleProfile => ({
  sub: `sub-${email}`,
  email,
  emailVerified: true,
  name,
  picture: null,
});

describe("loginWithGoogle (test DB)", () => {
  test("creates a STUDENT account with the sentinel hash", async () => {
    await ensureRoles();
    const email = `g-new-${Date.now()}@t.test`;
    const r = await loginWithGoogle(profileOf(email, "Grace Hopper"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.created).toBe(true);

    const user = await db.user.findUnique({
      where: { email },
      include: { role: true },
    });
    expect(user).not.toBeNull();
    expect(user!.role.key).toBe("STUDENT");
    expect(user!.name).toBe("Grace Hopper");
    expect(user!.passwordHash).toBe(OAUTH_PASSWORD_SENTINEL);
    // the sentinel is not a scrypt hash — no password can ever match it
    expect(await verifyPassword("Passw0rd!", user!.passwordHash)).toBe(false);
    expect(await verifyPassword("", user!.passwordHash)).toBe(false);
    expect(await verifyPassword(OAUTH_PASSWORD_SENTINEL, user!.passwordHash)).toBe(false);
  });

  test("falls back to the email local-part when Google sends no name", async () => {
    await ensureRoles();
    const email = `g.noname.${Date.now()}@t.test`;
    const r = await loginWithGoogle(profileOf(email, null));
    expect(r.ok).toBe(true);
    const user = await db.user.findUnique({ where: { email } });
    // fallback name = the sanitized email local-part (dots kept)
    expect(user!.name).toBe(email.split("@")[0]);
  });

  test("an existing ACTIVE password account links by verified email", async () => {
    await ensureRoles();
    const email = `g-link-${Date.now()}@t.test`;
    const first = await loginWithGoogle(profileOf(email));
    expect(first.ok && first.created).toBe(true);

    const second = await loginWithGoogle(profileOf(email, "Renamed Person"));
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.created).toBe(false);
    expect((first as { userId: string }).userId).toBe(second.userId);
    // profile fields are NOT overwritten on later sign-ins
    const user = await db.user.findUnique({ where: { email } });
    expect(user!.name).toBe(email.split("@")[0]); // kept the creation-time fallback name
  });

  test("a non-ACTIVE account is refused", async () => {
    await ensureRoles();
    const email = `g-susp-${Date.now()}@t.test`;
    const r1 = await loginWithGoogle(profileOf(email));
    expect(r1.ok).toBe(true);
    await db.user.update({ where: { email }, data: { status: "SUSPENDED" } });

    const r2 = await loginWithGoogle(profileOf(email));
    expect(r2).toEqual({ ok: false, reason: "account_inactive" });
  });
});

/* ------------------------------------------------------------------ */
/* configuration probe                                                 */
/* ------------------------------------------------------------------ */

describe("googleOAuthConfigured", () => {
  test("reflects the presence of both credentials", () => {
    // .env in the sandbox defines them; the assertion is deliberately
    // environment-agnostic — we only check the boolean agrees with reality
    const hasBoth = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    expect(googleOAuthConfigured()).toBe(hasBoth);
  });
});

/* ------------------------------------------------------------------ */
/* requestOrigin + googleRedirectUri — origin-first redirect minting   */
/* (regression: stale env values caused live redirect_uri_mismatch)   */
/* ------------------------------------------------------------------ */

const mkReq = (headers: Record<string, string>) => ({
  headers: { get: (k: string) => headers[k.toLowerCase()] ?? null },
  nextUrl: { origin: "http://fallback.invalid:9999" },
});

describe("requestOrigin (proxy headers win over nextUrl)", () => {
  test("Vercel-style forwarded host + proto", () => {
    const req = mkReq({
      "x-forwarded-host": "data-verse-azure.vercel.app",
      "x-forwarded-proto": "https",
      host: "internal:3000",
    });
    expect(requestOrigin(req)).toBe("https://data-verse-azure.vercel.app");
  });

  test("comma-separated forwarded values use the first entry", () => {
    const req = mkReq({
      "x-forwarded-host": "a.example.com, b.example.com",
      "x-forwarded-proto": "https, https",
    });
    expect(requestOrigin(req)).toBe("https://a.example.com");
  });

  test("bare host header: https for public hosts, http for loopback", () => {
    expect(requestOrigin(mkReq({ host: "data-verse-azure.vercel.app" }))).toBe(
      "https://data-verse-azure.vercel.app"
    );
    expect(requestOrigin(mkReq({ host: "localhost:3000" }))).toBe("http://localhost:3000");
    expect(requestOrigin(mkReq({ host: "127.0.0.1:5433" }))).toBe("http://127.0.0.1:5433");
  });

  test("no host headers at all falls back to nextUrl.origin", () => {
    expect(requestOrigin(mkReq({}))).toBe("http://fallback.invalid:9999");
  });
});

describe("googleRedirectUri (origin-first)", () => {
  test("an explicit origin always mints the canonical callback path", () => {
    expect(googleRedirectUri("https://data-verse-azure.vercel.app")).toBe(
      "https://data-verse-azure.vercel.app/api/auth/google/callback"
    );
    expect(googleRedirectUri("http://localhost:3000")).toBe(
      "http://localhost:3000/api/auth/google/callback"
    );
  });

  test("an explicit origin beats a configured env override", () => {
    const prev = process.env.GOOGLE_REDIRECT_URI;
    process.env.GOOGLE_REDIRECT_URI = "https://stale.example.com/api/auth/google/callback";
    try {
      expect(googleRedirectUri("https://data-verse-azure.vercel.app")).toBe(
        "https://data-verse-azure.vercel.app/api/auth/google/callback"
      );
    } finally {
      if (prev === undefined) delete process.env.GOOGLE_REDIRECT_URI;
      else process.env.GOOGLE_REDIRECT_URI = prev;
    }
  });
});
