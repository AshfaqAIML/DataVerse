"use client";

/**
 * bik/studio.tsx — the Analytics Studio: DataVerse Academy's premium BI
 * surface, where every Data Analytics & Business Intelligence graph of
 * the platform lives.
 *
 * Three tabs, one design system:
 *   · My insights — the learner's own history as a live BI dashboard
 *     (real API data, theme-following paper surface)
 *   · Dashboards — three deliberately different composition layouts on
 *     the labelled Nova Retail sample dataset, driven by one shared
 *     filter state (date ranges · categories · region · channel)
 *   · Gallery — the catalogue of nineteen BI chart types, every entry
 *     live and reusing the GraphKit foundation
 *
 * The surface toggle flips dashboards + gallery between the signature
 * midnight instrument canvas and the theme-following paper mode —
 * dark and light, one palette.
 */
import { useMemo, useState } from "react";
import { BarChart3, LayoutDashboard, LineChart, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { GkSurfaceProvider } from "@/components/graphkit/frame";
import { type GkSurfaceMode } from "@/components/graphkit/tokens";
import { SCREEN_SERIES } from "@/components/graphkit/tokens";
import { LearningInsights } from "./insights";
import { ExecutiveOverview, ConversionDeepDive, SegmentExplorer } from "./dashboards";
import { useNovaFilter } from "./filters";
import { BIK_GROUPS, BIK_REGISTRY, type BikEntry } from "./registry";

type Tab = "insights" | "dashboards" | "gallery";
type DashKind = "executive" | "conversion" | "segments";

const TABS: Array<{ id: Tab; label: string; icon: React.ElementType; hint: string }> = [
  { id: "insights", label: "My insights", icon: Sparkles, hint: "Your own learning history, live from the progress tables" },
  { id: "dashboards", label: "Dashboards", icon: LayoutDashboard, hint: "Three composition layouts on the labelled sample dataset" },
  { id: "gallery", label: "Chart gallery", icon: BarChart3, hint: "All nineteen BI chart types, each live" },
];

const DASHBOARDS: Array<{ id: DashKind; label: string; blurb: string }> = [
  {
    id: "executive",
    label: "Executive overview",
    blurb: "KPI band → asymmetric 8/4 hero trend + mix → 5/7 rhythm heatmap + detail table. The layout leadership skims.",
  },
  {
    id: "conversion",
    label: "Conversion deep-dive",
    blurb: "Tall 5-col funnel beside a 7-col margin bridge, then a 6/6 channel pair and a full-width Sankey. Follows one question down the pipe.",
  },
  {
    id: "segments",
    label: "Segment explorer",
    blurb: "Tall 7-col violin + histogram rail, scatter + bubble pair, matrix + stacked area, full-width map. Built for digging.",
  },
];

export function AnalyticsStudio({ navigate }: { navigate: (hash: string) => void }) {
  const [tab, setTab] = useState<Tab>("insights");
  const [surface, setSurface] = useState<GkSurfaceMode>("screen");
  const [query, setQuery] = useState("");
  const [dash, setDash] = useState<DashKind>("executive");
  const filter = useNovaFilter();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BIK_REGISTRY;
    return BIK_REGISTRY.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.blurb.toLowerCase().includes(q) ||
        e.tags.some((t) => t.includes(q)) ||
        e.group.includes(q),
    );
  }, [query]);

  return (
    <GkSurfaceProvider mode={surface}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        {/* ------------------------------------------------------- hero ------ */}
        <header className="mb-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-viz-1">
                DataVerse Academy · Business Intelligence
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-ink sm:text-[44px]">
                The Analytics <span className="dv-gradient-text">Studio</span>
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                Every analytical graph on the platform, designed as one premium instrument family: KPI panels with
                honest deltas, trend heroes with rolling bands, funnels that show their drop-offs, maps that state
                their projections. Real data where you have it; clearly-labelled sample data where you don&rsquo;t.
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              {tab !== "insights" && (
                <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-inset p-1" role="group" aria-label="Chart surface mode">
                  {(
                    [
                      { m: "screen" as const, label: "midnight screen", hint: "theme-constant instrument canvas" },
                      { m: "paper" as const, label: "paper", hint: "theme-following surfaces" },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.m}
                      type="button"
                      title={o.hint}
                      aria-pressed={surface === o.m}
                      onClick={() => setSurface(o.m)}
                      className={cn(
                        "rounded-lg px-3.5 py-2 text-[12px] font-semibold transition-colors",
                        surface === o.m ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink",
                      )}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              {tab === "gallery" && (
                <label className="relative">
                  <span className="sr-only">Search chart types</span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="filter by name or tag…"
                    aria-label="Search BI chart types"
                    className="w-56 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-viz-1/60 focus:outline-none"
                  />
                </label>
              )}
            </div>
          </div>

          {/* tab rail */}
          <div className="mt-7 flex flex-wrap gap-1.5 border-b border-border-subtle pb-3" role="tablist" aria-label="Analytics Studio sections">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  title={t.hint}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors",
                    active
                      ? "bg-viz-1/12 text-viz-1"
                      : "text-ink-3 hover:bg-surface-inset hover:text-ink-2",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {t.label}
                </button>
              );
            })}
            <p className="ml-auto hidden items-center gap-1.5 self-center text-[11.5px] text-ink-3 sm:flex">
              <LineChart className="h-3.5 w-3.5" aria-hidden />
              {BIK_REGISTRY.length} chart types · zero new visualization dependencies
            </p>
          </div>

          {/* coordinated palette documentation */}
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">The analytical palette</h2>
              <div className="mt-4 flex items-end gap-1.5">
                {SCREEN_SERIES.map((c) => (
                  <div key={c} className="flex-1" title={c}>
                    <div className="h-9 rounded-md" style={{ background: c, boxShadow: `0 0 12px ${c}55` }} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
                Indigo leads, blue supports, violet highlights; cyan, emerald, amber and rose extend the ramp with
                restrained saturation. Semantic accents — emerald for increases, rose for decreases, indigo for
                totals — are consistent across every waterfall, KPI delta and funnel.
              </p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">Three compositions, not one template</h2>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-3">
                <li><span className="font-semibold text-ink-2">Executive</span> — headline-first: KPI band, 8/4 hero + mix, detail table.</li>
                <li><span className="font-semibold text-ink-2">Conversion</span> — question-first: tall funnel, wide bridge, flow diagram.</li>
                <li><span className="font-semibold text-ink-2">Segments</span> — exploration-first: tall violin, paired relationships, map.</li>
              </ul>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
                Every composition shares one filter state, so no two panels can disagree about the slice being shown.
              </p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">The honesty contract</h2>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-3">
                <li>My Insights plots only your own progress-table data — zeros are honest zeros.</li>
                <li>Nova Retail Co. is a seeded synthetic teaching dataset, badged <span className="font-semibold">sample data</span> on every surface.</li>
                <li>Deltas, bands, KDEs, correlations and funnels are computed at render time from the underlying rows.</li>
                <li>Upstream funnel stages state their assumptions; the map states its projection and stylized basemap.</li>
              </ul>
            </div>
          </div>
        </header>

        {/* ------------------------------------------------------- panels ---- */}
        {tab === "insights" && <LearningInsights navigate={navigate} />}

        {tab === "dashboards" && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Dashboard composition">
              {DASHBOARDS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={dash === d.id}
                  onClick={() => setDash(d.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all",
                    dash === d.id
                      ? "border-viz-1/50 bg-viz-1/8 shadow-e1"
                      : "border-border-subtle bg-surface hover:border-border hover:shadow-e1",
                  )}
                >
                  <span className={cn("text-[13.5px] font-semibold", dash === d.id ? "text-viz-1" : "text-ink")}>
                    {d.label}
                  </span>
                  <span className="mt-1.5 block text-[12px] leading-relaxed text-ink-3">{d.blurb}</span>
                </button>
              ))}
            </div>
            {dash === "executive" && <ExecutiveOverview filter={filter} />}
            {dash === "conversion" && <ConversionDeepDive filter={filter} />}
            {dash === "segments" && <SegmentExplorer filter={filter} />}
          </div>
        )}

        {tab === "gallery" && (
          <div>
            {BIK_GROUPS.map((g) => {
              const entries = filtered.filter((e: BikEntry) => e.group === g.id);
              if (!entries.length) return null;
              return (
                <section key={g.id} className="mb-12" aria-labelledby={`bik-${g.id}`}>
                  <div className="mb-5 flex items-baseline gap-4 border-b border-border-subtle pb-3">
                    <h2 id={`bik-${g.id}`} className="font-display text-2xl font-semibold text-ink">
                      {g.label}
                    </h2>
                    <p className="hidden text-[13px] text-ink-3 sm:block">{g.blurb}</p>
                    <span
                      className="ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular"
                      style={{ color: g.hue, background: `color-mix(in srgb, ${g.hue} 12%, transparent)` }}
                    >
                      {entries.length}
                    </span>
                  </div>
                  <div className="grid gap-6 xl:grid-cols-2">
                    {entries.map((e) => (
                      <figure key={e.id} className={cn(e.wide && "xl:col-span-2")}>
                        <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <figcaption className="font-mono text-[12.5px] font-semibold text-ink">{e.title}</figcaption>
                          <div className="flex flex-wrap gap-1.5">
                            {e.tags.slice(0, 4).map((t) => (
                              <span
                                key={t}
                                className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-3"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        {e.render()}
                      </figure>
                    ))}
                  </div>
                </section>
              );
            })}
            {filtered.length === 0 && (
              <div className="grid place-items-center rounded-2xl border border-dashed border-border-subtle py-24">
                <p className="text-sm text-ink-3">No chart types match “{query}”.</p>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------ footer ---- */}
        <footer className="mt-16 rounded-2xl border border-border-subtle bg-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Using the BI suite</h2>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-2">
            Every component is prop-driven and reuses the GraphKit chassis — import from
            <span className="mx-1 rounded bg-surface-inset px-1.5 py-0.5 font-mono text-[11px] text-ink">@/components/bik</span>
            and pass your own data. The dashboards demonstrate three distinct composition grammars; the gallery is the
            type catalogue. Analytics lessons and the dataviz playground can adopt any figure in one import.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-ink-3">
            <button type="button" onClick={() => navigate("#/graphlab")} className="link-dv font-semibold">
              Compare: Graph Lab (the scientific system) →
            </button>
            <button type="button" onClick={() => navigate("#/labs")} className="link-dv font-semibold">
              The Learning Laboratories →
            </button>
            <button type="button" onClick={() => navigate("#/dashboard")} className="link-dv font-semibold">
              Your student dashboard →
            </button>
          </div>
          <p className="mt-5 text-[11.5px] text-ink-3">
            {BIK_REGISTRY.length} BI chart types · 3 dashboard compositions · 1 shared filter state · real and
            clearly-labelled sample data, never mixed up.
          </p>
        </footer>
      </div>
    </GkSurfaceProvider>
  );
}
