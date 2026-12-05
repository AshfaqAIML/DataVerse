import { NextResponse } from "next/server";
import { withApi } from "@/lib/api/handler";
import { clientIp } from "@/lib/api/rate-limit";
import { logger } from "@/lib/logger";
import { createSession, setSessionCookie } from "@/auth/session";
import {
  GOOGLE_STATE_COOKIE,
  exchangeCodeForTokens,
  fetchGoogleProfile,
  googleRedirectUri,
  loginWithGoogle,
  requestOrigin,
  statesMatch,
} from "@/auth/google";

/**
 * GET /api/auth/google/callback — the return leg of Google sign-in.
 *
 * A browser lands here mid-flow, so every outcome is a redirect (never a
 * JSON envelope): success goes to the dashboard with a fresh session
 * cookie, failures go home with an `authError` code the shell translates
 * into a friendly banner:
 *
 *   google_cancelled         the learner backed out on Google's consent page
 *   google_state             state/cookie mismatch — expired or forged request
 *   google_email_unverified  Google has not verified that account's email
 *   google_account_inactive  the account exists but is not ACTIVE
 *   google_failed            token exchange / profile / unexpected error
 */
export const GET = withApi({ rateLimit: "auth", bucket: "auth:google-callback" }, async ({ req }) => {
  // Origin-first (proxy headers, see requestOrigin): the post-login redirect
  // and the token-exchange redirect_uri must match the host the browser used.
  const base = requestOrigin(req);
  const fail = (code: string) => NextResponse.redirect(new URL(`/?authError=${code}`, base));
  const clearState = (res: NextResponse): NextResponse => {
    res.cookies.set({ name: GOOGLE_STATE_COOKIE, value: "", path: "/", maxAge: 0 });
    return res;
  };

  const q = req.nextUrl.searchParams;

  // 1) the learner backed out on the consent screen — no error, just cancelled
  if (q.get("error")) return clearState(fail("google_cancelled"));

  const code = q.get("code");
  const state = q.get("state");
  if (!code || !state) return clearState(fail("google_failed"));

  // 2) CSRF: the state parameter must match the httpOnly cookie from initiation
  if (!statesMatch(state, req.cookies.get(GOOGLE_STATE_COOKIE)?.value)) {
    logger.warn("google_oauth_state_mismatch", { ip: clientIp(req) });
    return clearState(fail("google_state"));
  }

  try {
    // 3) code -> access token -> verified profile
    const tokens = await exchangeCodeForTokens(code, googleRedirectUri(requestOrigin(req)));
    const profile = await fetchGoogleProfile(tokens.accessToken);
    if (!profile.emailVerified) return clearState(fail("google_email_unverified"));

    // 4) find-or-create the account, then mint our own opaque session
    const result = await loginWithGoogle(profile);
    if (!result.ok) return clearState(fail("google_account_inactive"));

    const { token, expiresAt } = await createSession(result.userId, {
      ip: clientIp(req),
      userAgent: req.headers.get("user-agent") ?? undefined,
    });
    logger.info("google_signin", { userId: result.userId, created: result.created, ip: clientIp(req) });

    const res = NextResponse.redirect(new URL("/?authed=google#/dashboard", base));
    setSessionCookie(res, token, expiresAt);
    clearState(res);
    return res;
  } catch (err) {
    // GoogleOAuthError messages are status codes only — no code/token ever logged
    logger.warn("google_oauth_failed", {
      reason: err instanceof Error ? err.message : "unknown",
      ip: clientIp(req),
    });
    return clearState(fail("google_failed"));
  }
});
