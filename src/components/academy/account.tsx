"use client";

/**
 * Account controls — real session state against /api/auth/session, with
 * sign-in / sign-out and registration links. No mock user, ever.
 */
import { useEffect, useState } from "react";
import { LogIn, LogOut, Menu, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

interface SessionUser {
  email: string;
  name?: string;
  role?: string;
}

interface SessionResponse {
  authenticated: boolean;
  user: SessionUser | null;
}

/** Poll the real session endpoint once on mount (and on focus). */
export function useSession() {
  const [session, setSession] = useState<SessionResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as SessionResponse;
        if (!cancelled) setSession(data);
      } catch {
        if (!cancelled) setSession({ authenticated: false, user: null });
      }
    };
    load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, []);

  return session;
}

export function AccountControls({ className }: { className?: string }) {
  const session = useSession();
  const [open, setOpen] = useState(false);

  if (session === null) {
    // loading: keep the slot's shape without inventing a user
    return <div className={cn("h-9 w-9 animate-pulse rounded-lg bg-surface-inset", className)} aria-hidden="true" />;
  }

  if (!session.authenticated || !session.user) {
    return (
      <div className={cn("flex items-center gap-1.5", className)}>
        <a
          href="/sign-in"
          onClick={(e) => e.preventDefault()}
          className="hidden h-9 items-center whitespace-nowrap rounded-lg px-3 text-[13px] font-medium text-ink-3 transition-colors hover:text-ink sm:flex"
          aria-disabled="true"
          title="Sign-in is served by the account app"
        >
          <LogIn className="mr-1.5 h-4 w-4" />
          Sign in
        </a>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-[13px] font-medium text-ink shadow-e1 transition-colors hover:border-border-strong"
        >
          <UserRound className="h-4 w-4" />
          <span className="hidden sm:inline">Account</span>
        </button>
        {open && (
          <div className="absolute right-4 top-14 z-50 w-64 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-e3">
            <p className="px-3 py-2 text-[12px] leading-relaxed text-ink-3">
              Your progress is saved on this device. A DataVerse account syncs it across devices — enrollment opens
              with the first cohort.
            </p>
          </div>
        )}
      </div>
    );
  }

  const initial = (session.user.name ?? session.user.email ?? "?").slice(0, 1).toUpperCase();
  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2 shadow-e1 transition-colors hover:border-border-strong"
        aria-expanded={open}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[12px] font-bold text-primary-foreground">
          {initial}
        </span>
        <Menu className="h-3.5 w-3.5 text-ink-3" />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-60 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-e3">
          <p className="truncate px-3 py-2 text-[13px] font-medium text-ink">{session.user.name ?? session.user.email}</p>
          <p className="truncate px-3 pb-2 text-[11.5px] text-ink-3">{session.user.email}</p>
          <div className="my-1 h-px bg-border-subtle" />
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-subtle"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
              window.location.reload();
            }}
          >
            <LogOut className="h-4 w-4 text-ink-3" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
