"use client";

/**
 * bik/filters.tsx — the shared analytical filter bar.
 *
 * One filter state (date range · category multi-select · region · channel)
 * feeds every dashboard composition, so the KPI band, the hero trend, the
 * supporting charts and the data table always describe the *same* slice —
 * the defining property of a real BI product. Preset date ranges are
 * computed against the dataset's latest day, and the active window is
 * printed in plain text next to the controls.
 */
import { useMemo, useState } from "react";
import { CalendarDays, Database, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { NOVA_BADGE, NOVA_CATEGORIES, NOVA_REGIONS, NOVA_CHANNELS, novaRows, windowEnds, type NovaCategory, type NovaChannel } from "@/lib/bik/nova";

// ---------------------------------------------------------------------------
// State hook
// ---------------------------------------------------------------------------

export interface NovaFilterState {
  days: 30 | 90 | 180 | 365;
  categories: Set<NovaCategory>;
  region: string; // region id or "ALL"
  channel: NovaChannel | "ALL";
}

export function useNovaFilter(initial: Partial<NovaFilterState> = {}): {
  state: NovaFilterState;
  setDays: (d: NovaFilterState["days"]) => void;
  toggleCategory: (c: NovaCategory) => void;
  clearCategories: () => void;
  setRegion: (r: string) => void;
  setChannel: (c: NovaChannel | "ALL") => void;
  window: { from: string; to: string };
} {
  const [state, setState] = useState<NovaFilterState>({
    days: initial.days ?? 90,
    categories: initial.categories ?? new Set(),
    region: initial.region ?? "ALL",
    channel: initial.channel ?? "ALL",
  });
  const windowBounds = useMemo(() => {
    const last = novaRows().at(-1)?.date;
    if (!last) return { from: "", to: "" };
    return { to: last, from: windowEnds(last, state.days).current };
  }, [state.days]);
  return {
    state,
    setDays: (days) => setState((s) => ({ ...s, days })),
    toggleCategory: (c) =>
      setState((s) => {
        const next = new Set(s.categories);
        if (next.has(c)) next.delete(c);
        else next.add(c);
        // empty set = all categories (not none)
        return { ...s, categories: next };
      }),
    clearCategories: () => setState((s) => ({ ...s, categories: new Set() })),
    setRegion: (region) => setState((s) => ({ ...s, region })),
    setChannel: (channel) => setState((s) => ({ ...s, channel })),
    window: windowBounds,
  };
}

// ---------------------------------------------------------------------------
// The bar
// ---------------------------------------------------------------------------

const RANGE_PRESETS: Array<{ d: NovaFilterState["days"]; label: string }> = [
  { d: 30, label: "30 days" },
  { d: 90, label: "90 days" },
  { d: 180, label: "6 months" },
  { d: 365, label: "12 months" },
];

function prettyDate(iso: string): string {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function NovaFilterBar({
  filter,
  showChannel = true,
  title = "Filters",
}: {
  filter: ReturnType<typeof useNovaFilter>;
  showChannel?: boolean;
  title?: string;
}) {
  const { state, setDays, toggleCategory, clearCategories, setRegion, setChannel, window: win } = filter;
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-ink-2">
          <Filter className="h-3.5 w-3.5 text-ink-3" aria-hidden />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-3">{title}</span>
        </div>
        <span
          title={NOVA_BADGE}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/8 px-2.5 py-1 text-[10.5px] font-semibold text-amber-600 dark:text-amber-400"
        >
          <Database className="h-3 w-3" aria-hidden />
          Sample data — Nova Retail Co.
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[auto_1fr_auto]">
        {/* date range */}
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-3">
            <CalendarDays className="h-3 w-3" aria-hidden /> Date range
          </p>
          <div className="inline-flex rounded-xl border border-border-subtle bg-surface-inset p-0.5" role="group" aria-label="Date range preset">
            {RANGE_PRESETS.map((p) => (
              <button
                key={p.d}
                type="button"
                aria-pressed={state.days === p.d}
                onClick={() => setDays(p.d)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors",
                  state.days === p.d ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 font-mono text-[10.5px] tabular text-ink-3">
            {prettyDate(win.from)} → {prettyDate(win.to)} · {state.days} days
          </p>
        </div>

        {/* categories */}
        <div className="min-w-0">
          <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-3">
            Categories{" "}
            <span className="font-normal normal-case tracking-normal text-ink-3">
              (empty = all{state.categories.size > 0 ? ` · ${state.categories.size} selected` : ""})
            </span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {NOVA_CATEGORIES.map((c) => {
              const on = state.categories.has(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleCategory(c)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    on
                      ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
                      : "border-border-subtle bg-surface text-ink-3 hover:border-border hover:text-ink-2",
                  )}
                >
                  {c}
                </button>
              );
            })}
            {state.categories.size > 0 && (
              <button
                type="button"
                onClick={clearCategories}
                className="rounded-full border border-transparent px-2 py-1 text-[11px] font-medium text-ink-3 underline-offset-2 hover:text-ink hover:underline"
              >
                clear
              </button>
            )}
          </div>
        </div>

        {/* region + channel */}
        <div className="flex flex-wrap gap-4 lg:justify-end">
          <div>
            <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-3">Region</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={state.region === "ALL"}
                onClick={() => setRegion("ALL")}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  state.region === "ALL"
                    ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
                    : "border-border-subtle bg-surface text-ink-3 hover:text-ink-2",
                )}
              >
                All
              </button>
              {NOVA_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={state.region === r.id}
                  onClick={() => setRegion(r.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    state.region === r.id
                      ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
                      : "border-border-subtle bg-surface text-ink-3 hover:text-ink-2",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          {showChannel && (
            <div>
              <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-3">Channel</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={state.channel === "ALL"}
                  onClick={() => setChannel("ALL")}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                    state.channel === "ALL"
                      ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
                      : "border-border-subtle bg-surface text-ink-3 hover:text-ink-2",
                  )}
                >
                  All
                </button>
                {NOVA_CHANNELS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={state.channel === c}
                    onClick={() => setChannel(c)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                      state.channel === c
                        ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
                        : "border-border-subtle bg-surface text-ink-3 hover:text-ink-2",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
