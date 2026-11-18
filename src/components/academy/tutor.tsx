"use client";

/**
 * TutorView — Ada, the AI personal tutor, over the real conversation API
 * (/api/ai/conversations). Sessions require an authenticated account;
 * for anonymous visitors the view states that honestly and shows what
 * Ada can do — no simulated chat.
 */
import { useEffect, useRef, useState } from "react";
import { MessagesSquare, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED = [
  "Explain the A* optimality proof in simpler terms",
  "Quiz me on constraint propagation",
  "Walk me through the Sussman anomaly step by step",
  "My alpha-beta trace disagrees with the lesson — help me find the bug",
];

export function TutorView() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { authenticated: false }))
      .then((d) => setAuthed(!!d.authenticated))
      .catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text: string) => {
    if (!text.trim() || busy || authed !== true) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setDraft("");
    setBusy(true);
    try {
      const created = await fetch("/api/ai/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: text.slice(0, 60) }),
      });
      if (!created.ok) throw new Error("conversation failed");
      const { id } = await created.json();
      const reply = await fetch(`/api/ai/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const data = await reply.json();
      const answer =
        data?.message?.content ??
        data?.content ??
        data?.reply ??
        (reply.ok ? "…" : "Something went wrong on my side — try again.");
      setMessages((m) => [...m, { role: "assistant", content: answer }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I could not reach the conversation service — please try again in a moment." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <header className="max-w-2xl">
        <p className="eyebrow text-violet-500">The tutor</p>
        <h1 className="t-page mt-2 text-ink">Ada, your AI tutor</h1>
        <p className="t-body mt-3">
          Socratic guidance grounded in the lessons you are reading: Ada explains, quizzes and traces beside you.
          Conversations are saved to your account.
        </p>
      </header>

      {authed === null && (
        <div className="h-32 animate-pulse rounded-2xl border border-border-subtle bg-surface-subtle/50" aria-hidden="true" />
      )}

      {authed === false && (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-8 text-center">
          <MessagesSquare className="mx-auto h-7 w-7 text-violet-500" />
          <p className="mt-3 text-[15px] font-semibold text-ink">Ada talks to accounts, not browsers</p>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-3">
            Your lesson progress is saved on this device already; a DataVerse account adds Ada, synced notes and
            certificates. Enrollment opens with the first cohort — until then, the lessons, exercises and projects are
            all here, unauthenticated.
          </p>
          <div className="mx-auto mt-5 max-w-lg space-y-1.5 text-left">
            <p className="dv-kicker text-center">What asking Ada will be like</p>
            {SUGGESTED.map((s) => (
              <p key={s} className="rounded-lg border border-border-subtle bg-surface px-3.5 py-2 font-mono text-[11.5px] text-ink-2">
                {s}
              </p>
            ))}
          </div>
        </div>
      )}

      {authed === true && (
        <div className="flex min-h-[26rem] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-e1">
          <div className="flex items-center gap-2.5 border-b border-border-subtle bg-surface-subtle/50 px-5 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--dv-violet-500)_14%,transparent)]">
              <Sparkles className="h-4 w-4 text-violet-500" />
            </span>
            <div>
              <p className="text-[13.5px] font-semibold text-ink">Ada</p>
              <p className="text-[11px] text-ink-3">grounded in the Classical AI curriculum</p>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {messages.length === 0 && (
              <div className="space-y-2 py-4">
                <p className="text-[13px] text-ink-3">Start with one of these:</p>
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="block w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-left font-mono text-[12px] text-ink-2 transition-colors hover:border-violet-400/50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-surface-subtle text-ink"
                )}
              >
                {m.content}
              </div>
            ))}
            {busy && (
              <div className="max-w-[60%] rounded-2xl bg-surface-subtle px-4 py-2.5">
                <span className="inline-flex gap-1" aria-label="Ada is thinking">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-3 [animation-delay:240ms]" />
                </span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="flex gap-2 border-t border-border-subtle px-4 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about any lesson, concept or trace…"
              className="h-11 min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface-inset px-4 text-[14px] text-ink placeholder:text-ink-3/70 focus:border-violet-400/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
              aria-label="Send"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
