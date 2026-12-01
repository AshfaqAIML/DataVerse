"use client";

/**
 * OAuth banner — turns the ?authError=… / ?authed=… search params left by
 * the Google sign-in redirects into a friendly, dismissible message.
 *
 * The app is hash-routed, so these are the only query params the root ever
 * carries; after reading them the banner scrubs them from the URL
 * (history.replaceState, keeping the hash) so a refresh or shared link
 * never replays the message.
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, X } from "lucide-react";

const ERROR_COPY: Record<string, string> = {
  google_not_configured:
    "Google sign-in is not configured on this deployment yet — use email and password for now.",
  google_cancelled: "Google sign-in was cancelled — no account was created.",
  google_state: "That sign-in attempt expired or looked unsafe. Please start Google sign-in again.",
  google_email_unverified:
    "Google has not verified that account's email. Verify it in your Google account settings, then try again.",
  google_account_inactive: "This account is not active — contact support for help.",
  google_failed: "Google sign-in did not complete. Please try again in a moment.",
};

export function OAuthBanner() {
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    // Search params survive SSR-declared hydration only after mount, so
    // read them here (never during render — keeps SSR/CSR markup equal).
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("authError");
    const authed = params.get("authed");

    let next: { kind: "ok" | "error"; text: string } | null = null;
    if (authError) {
      next = { kind: "error", text: ERROR_COPY[authError] ?? "Sign-in did not complete — please try again." };
    } else if (authed === "google") {
      next = { kind: "ok", text: "Signed in with Google — welcome to DataVerse Academy." };
    }
    if (next) {
      // Mounting-time sync with the page URL (an external system) — the
      // setState here is the whole point of the effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessage(next);
      // scrub the params (keep the #hash) so refresh/share cannot replay it
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      const t = window.setTimeout(() => setMessage(null), 8000);
      return () => window.clearTimeout(t);
    }
  }, []);

  if (!message || typeof document === "undefined") return null;

  return createPortal(
    <div
      role={message.kind === "error" ? "alert" : "status"}
      aria-live="polite"
      className={
        "fixed left-1/2 top-4 z-(--dv-z-top) w-auto max-w-md -translate-x-1/2 px-4 " +
        (message.kind === "error"
          ? "dv-pop rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-[13px] text-danger-text shadow-e3"
          : "dv-pop rounded-xl border border-border-subtle bg-surface px-4 py-3 text-[13px] text-ink shadow-e3")
      }
    >
      <div className="flex items-center gap-2.5">
        {message.kind === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />}
        <span>{message.text}</span>
        <button
          type="button"
          onClick={() => setMessage(null)}
          aria-label="Dismiss message"
          className="ml-1 rounded-lg p-1 text-ink-3 transition-colors hover:bg-accent hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>,
    document.body
  );
}
