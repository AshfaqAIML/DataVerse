"use client";

/**
 * graphkit/gallery.tsx — Graph Lab: the public home of the Advanced
 * Visualization Design System. One page, every component live, plus the
 * design documentation (palette, principles, architecture) so authors know
 * exactly what to import and how the system thinks.
 *
 * The surface toggle flips the whole gallery between the signature
 * midnight "screen" mode and the theme-following "paper" mode — one click
 * demonstrates that the palette coordinates in Daylight and Observatory.
 */

import { useMemo, useState } from "react";
import { GkSurfaceProvider } from "./frame";
import { GK_GROUPS, GK_REGISTRY, type GkEntry } from "./registry";
import { SCREEN_SERIES, type GkSurfaceMode } from "./tokens";
import { cn } from "@/lib/utils";

export function GraphLab({ navigate }: { navigate: (hash: string) => void }) {
  const [surface, setSurface] = useState<GkSurfaceMode>("screen");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GK_REGISTRY;
    return GK_REGISTRY.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.blurb.toLowerCase().includes(q) ||
        e.tags.some((t) => t.includes(q)) ||
        e.group.includes(q),
    );
  }, [query]);

  const shown = new Set(filtered.map((e) => e.id));

  return (
    <GkSurfaceProvider mode={surface}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        {/* ------------------------------------------------ hero ---------- */}
        <header className="mb-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-viz-1">DataVerse Academy · Design System</p>
              <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-ink sm:text-[44px]">
                Graph Lab
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                The Advanced Visualization Design System: {GK_REGISTRY.length} reusable chart components sharing one
                premium scientific language — deep charcoal instrument canvases, fine coordinate grids, refined indigo
                and blue lines, restrained violet highlights, soft glowing data points and self-drawing curves. Every
                figure below is live; every number is computed from real data at render time.
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-inset p-1" role="group" aria-label="Chart surface mode">
                {(
                  [
                    { m: "screen", label: "midnight screen", hint: "theme-constant instrument canvas" },
                    { m: "paper", label: "paper", hint: "theme-following surfaces" },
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
              <label className="relative">
                <span className="sr-only">Search components</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="filter by name or tag…"
                  aria-label="Search graph components"
                  className="w-56 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-viz-1/60 focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* palette documentation */}
          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">The coordinated ramp</h2>
              <div className="mt-4 flex items-end gap-1.5">
                {SCREEN_SERIES.map((c) => (
                  <div key={c} className="group flex-1" title={c}>
                    <div className="h-10 rounded-md" style={{ background: c, boxShadow: `0 0 14px ${c}55` }} />
                    <div className="mt-1.5 font-mono text-[8.5px] text-ink-3">{c.slice(1)}</div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
                Indigo, blue and violet anchor the ramp; cyan, emerald, amber and rose extend it. Fixed hex on the
                midnight screen; adaptive <span className="font-mono text-[10.5px]">--dv-viz-*</span> tokens on paper —
                the same components repaint with the site theme.
              </p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">Figure anatomy</h2>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-3">
                <li>
                  <span className="font-semibold text-ink-2">Frame</span> — eyebrow chip, title, toolbar; legend, readout
                  chips and an explanation strip below.
                </li>
                <li>
                  <span className="font-semibold text-ink-2">Instrument canvas</span> — drafting texture, ambient glows,
                  fine coordinate grid with major/minor density, hairline frame, elegant mono ticks.
                </li>
                <li>
                  <span className="font-semibold text-ink-2">Marks</span> — self-drawing paths (pathLength-normalized),
                  growing bars, popping glowing dots, floating annotations and glass tooltips.
                </li>
                <li>
                  <span className="font-semibold text-ink-2">Controls</span> — wheel zoom + drag pan with floating glass
                  buttons, interactive legends (series selection), sliders and segmented controls, loading &amp; empty
                  states.
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">Honesty rules</h2>
              <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-ink-3">
                <li>No fabricated statistics: every plotted value is computed from its input array.</li>
                <li>Demo datasets are seeded (deterministic) and labelled as simulations; solar-system values are NASA/IAU fact-sheet figures; the prerequisite network is the real curriculum graph.</li>
                <li>Fits, correlations, quartiles, entropies and path costs are computed with textbook formulas in the component.</li>
                <li>All motion is CSS-only and disabled under prefers-reduced-motion; every figure is keyboard-reachable and labelled.</li>
              </ul>
            </div>
          </div>
        </header>

        {/* ------------------------------------------------ sections ------- */}
        {GK_GROUPS.map((g) => {
          const entries = filtered.filter((e) => e.group === g.id);
          if (!entries.length) return null;
          return (
            <section key={g.id} className="mb-14" aria-labelledby={`gk-${g.id}`}>
              <div className="mb-5 flex items-baseline gap-4 border-b border-border-subtle pb-3">
                <h2 id={`gk-${g.id}`} className="font-display text-2xl font-semibold text-ink">
                  {g.label}
                </h2>
                <p className="text-[13px] text-ink-3">{g.blurb}</p>
                <span className="ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular" style={{ color: g.hue, background: `color-mix(in srgb, ${g.hue} 12%, transparent)` }}>
                  {entries.length}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {entries.map((e) => (
                  <figure key={e.id} className={cn(!e.wide && "min-w-0", e.wide && "xl:col-span-2")}>
                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <figcaption className="font-mono text-[12.5px] font-semibold text-ink">{e.title}</figcaption>
                      <div className="flex flex-wrap gap-1.5">
                        {e.tags.slice(0, 4).map((t) => (
                          <span key={t} className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-3">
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
            <p className="text-sm text-ink-3">No components match “{query}”.</p>
          </div>
        )}

        {/* ------------------------------------------------ architecture -- */}
        <footer className="rounded-2xl border border-border-subtle bg-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Using the system</h2>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-2">
            Every component is prop-driven — the demos above just supply defaults. Import from
            <span className="mx-1 rounded bg-surface-inset px-1.5 py-0.5 font-mono text-[11px] text-ink">@/components/graphkit</span>
            and pass your own data; the frame, grid, palette, tooltips, zoom and theming come for free. Specialized
            layouts stay first-class: a Sankey will never be forced through a line-chart template, and a polar grid
            never fakes cartesian axes.
          </p>
          <div className="mt-4 grid gap-3 text-[12px] leading-relaxed text-ink-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-inset p-4 font-mono text-[11px] leading-relaxed">
              <span className="text-ink-2">{"// a lesson figure in two lines"}</span>
              <br />
              <span className="text-viz-5">import</span> {"{ LineChart }"} <span className="text-viz-5">from</span>{" "}
              <span className="text-ink">"@/components/graphkit"</span>;
              <br />
              {"<LineChart title=\"Accuracy per epoch\" series={mySeries} />"}
            </div>
            <div className="rounded-xl bg-surface-inset p-4 text-[12px] leading-relaxed">
              Surface modes travel through context: wrap any subtree in{" "}
              <span className="font-mono text-[11px]">GkSurfaceProvider</span> — or set{" "}
              <span className="font-mono text-[11px]">surface=\"paper\"</span> on any single frame for
              theme-following figures inside lessons.
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-ink-3">
            <button type="button" onClick={() => navigate("#/visuals")} className="link-dv font-semibold">
              Compare: the Visual Library (course demonstrations) →
            </button>
            <button type="button" onClick={() => navigate("#/insights")} className="link-dv font-semibold">
              The Analytics Studio (the BI suite) →
            </button>
            <button type="button" onClick={() => navigate("#/labs")} className="link-dv font-semibold">
              The Learning Laboratories →
            </button>
          </div>
          <p className="mt-5 text-[11.5px] text-ink-3">
            {GK_REGISTRY.length} components · {GK_GROUPS.length} families · zero new visualization dependencies —
            built on the platform’s own SVG foundation. {shown.size} shown.
          </p>
        </footer>
      </div>
    </GkSurfaceProvider>
  );
}
