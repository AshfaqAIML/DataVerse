"use client";

/**
 * Account controls — real session state against /api/auth/session, with
 * sign-in / sign-out via the AuthDialog (real /api/auth endpoints). When a
 * session exists the menu links straight to the personalized dashboard.
 * No mock user, ever.
 */
import { useEffect, useState } from "react";
import { LayoutDashboard, LogIn, LogOut, Sparkles, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthDialog } from "./auth-dialogs";

interface SessionUser {
  id?: string;
  email: string;
  name?: string;
  role?: { key?: string; name?: string } | string;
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
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-account-menu]")) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (session === null) {
    // loading: keep the slot's shape without inventing a user
    return <div className={cn("h-9 w-9 animate-pulse rounded-lg bg-surface-inset", className)} aria-hidden="true" />;
  }

  if (!session.authenticated || !session.user) {
    return (
      <div className={cn("flex items-center gap-1.5", className)}>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-[13px] font-medium text-ink shadow-e1 transition-colors hover:border-border-strong"
        >
          <LogIn className="h-4 w-4" />
          <span className="hidden sm:inline">Sign in</span>
        </button>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="hidden h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-[13px] font-semibold text-primary-foreground shadow-e1 transition-colors hover:bg-primary-hover 2xl:flex"
        >
          <Sparkles className="h-4 w-4" />
          My dashboard
        </button>
        <AuthDialog
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          reason="A DataVerse account unlocks the personalized dashboard, Ada the AI tutor, synced progress and certificates."
          onAuthed={() => window.location.reload()}
        />
      </div>
    );
  }

  const name = session.user.name ?? session.user.email;
  const initial = name.slice(0, 1).toUpperCase();
  return (
    <div className={cn("relative", className)} data-account-menu>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-surface px-2 shadow-e1 transition-colors hover:border-border-strong"
        aria-expanded={open}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[12px] font-bold text-primary-foreground">
          {initial}
        </span>
        <span className="hidden max-w-[9rem] truncate text-[13px] font-medium text-ink lg:inline">{name}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-64 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-e3">
          <p className="truncate px-3 py-2 text-[13px] font-medium text-ink">{name}</p>
          <p className="truncate px-3 pb-2 text-[11.5px] text-ink-3">{session.user.email}</p>
          <div className="my-1 h-px bg-border-subtle" />
          <a
            href="#/dashboard"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-subtle"
          >
            <LayoutDashboard className="h-4 w-4 text-ink-3" />
            My dashboard
          </a>
          <a
            href="#/tutor"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-subtle"
          >
            <Sparkles className="h-4 w-4 text-ink-3" />
            Ask Ada
          </a>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-subtle"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
              window.location.hash = "#/";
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

export { AuthDialog };
export function UserRoundIcon() {
  return <UserRound className="h-4 w-4" />;
}
