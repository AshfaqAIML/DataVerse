"use client";

/**
 * mathkit/studio.tsx — the Mathematics Studio: the dedicated home for every
 * MathKit lab, organized by domain (algebra, linear algebra, calculus,
 * statistics). Surface modes travel through context exactly like GraphKit:
 * the studio defaults to the midnight instrument screen; lesson embeds use
 * paper. A search filter matches titles and curriculum topics.
 */

import { useMemo, useState } from "react";
import { GkSurfaceProvider } from "../graphkit/frame";
import { MATHKIT_DOMAINS, MATHKIT_REGISTRY, type MathKitDomain } from "./registry";
import { cn } from "@/lib/utils";

export function MathStudio({ navigate }: { navigate: (hash: string) => void }) {
  const [query, setQuery] = useState("");
  const [surface, setSurface] = useState<"screen" | "paper">("screen");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MATHKIT_REGISTRY;
    return MATHKIT_REGISTRY.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.blurb.toLowerCase().includes(q) ||
        e.topics.some((t) => t.includes(q)) ||
        e.domain.includes(q),
    );
  }, [query]);

  const counts = useMemo(() => {
    const m = new Map<MathKitDomain, number>();
    for (const e of filtered) m.set(e.domain, (m.get(e.domain) ?? 0) + 1);
    return m;
  }, [filtered]);

  return (
    <GkSurfaceProvider mode={surface}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <header className="mb-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-viz-2">DataVerse Academy · Mathematics</p>
              <h1 className="t-display mt-2 text-ink">
                The Mathematics Studio
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                {MATHKIT_REGISTRY.length} specialized interactive laboratories for algebra, linear algebra, calculus and
                statistics. Every curve is computed from live parameters; every formula is typeset in KaTeX and re-rendered
                on each slider move; every readout — roots, determinants, p-values, R² — is the actual mathematics, not a
                decoration.
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-inset p-1" role="group" aria-label="Lab surface mode">
                {(
                  [
                    { m: "screen", label: "midnight screen" },
                    { m: "paper", label: "paper" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.m}
                    type="button"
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
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="search by topic… (try “eigen” or “p-value”)"
                aria-label="Search mathematics labs"
                className="w-64 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-viz-2/60 focus:outline-none"
              />
            </div>
          </div>

          {/* principles strip */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                h: "Parameters, not pictures",
                p: "Every coefficient, coordinate, bound and level is a slider paired with a typed numerical input — land on exact values or sweep continuously.",
              },
              {
                h: "Notation that never lies",
                p: "The formula bar re-typesets from the current state: y = 2x − 3 when m is 2, the characteristic polynomial with today's trace and determinant.",
              },
              {
                h: "Outputs beside outputs",
                p: "Readout chips carry the computed companions: roots to four decimals, ∇f, σ/√n, the p-value — each one derived at render time.",
              },
            ].map((card) => (
              <div key={card.h} className="rounded-2xl border border-border-subtle bg-surface p-5">
                <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-2">{card.h}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">{card.p}</p>
              </div>
            ))}
          </div>
        </header>

        {MATHKIT_DOMAINS.map((d) => {
          const entries = filtered.filter((e) => e.domain === d.id);
          if (!entries.length) return null;
          return (
            <section key={d.id} className="mb-14" aria-labelledby={`mk-${d.id}`}>
              <div className="mb-5 flex items-baseline gap-4 border-b border-border-subtle pb-3">
                <h2 id={`mk-${d.id}`} className="font-display text-2xl font-semibold text-ink">
                  {d.label}
                </h2>
                <p className="text-[13px] text-ink-3">{d.blurb}</p>
                {/* UX-06: 10% hue tint (was 12%) — viz-5/viz-9 measured 4.37/4.43:1
                    as 11px chip text at 12%; every domain hue passes 4.5:1 at 10%. */}
                <span className="ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular" style={{ color: d.hue, background: `color-mix(in srgb, ${d.hue} 10%, transparent)` }}>
                  {counts.get(d.id) ?? 0}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {entries.map((e) => (
                  <figure key={e.id} className={cn("min-w-0", e.wide && "xl:col-span-2")}>
                    <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <figcaption className="font-mono text-[12.5px] font-semibold text-ink">{e.title}</figcaption>
                      <div className="flex flex-wrap gap-1.5">
                        {e.topics.slice(0, 4).map((t) => (
                          <span key={t} className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-3">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <e.component />
                  </figure>
                ))}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="grid place-items-center rounded-2xl border border-dashed border-border-subtle py-24">
            <p className="text-sm text-ink-3">No labs match “{query}”.</p>
          </div>
        )}

        <footer className="rounded-2xl border border-border-subtle bg-surface p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Inside the courses</h2>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-ink-2">
            These same labs teach inside the Mathematics and Statistics courses — the lesson labs for vectors, matrices,
            eigenvalues, tangents, Riemann sums, gradient descent, histograms, distributions, confidence intervals,
            hypothesis tests and regression render MathKit components directly. The catalogue here is the complete,
            always-current reference.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px]">
            <button type="button" onClick={() => navigate("#/math")} className="link-dv font-semibold">The Mathematics course →</button>
            <button type="button" onClick={() => navigate("#/stats")} className="link-dv font-semibold">The Statistics course →</button>
            <button type="button" onClick={() => navigate("#/graphlab")} className="link-dv font-semibold">Graph Lab (chart components) →</button>
          </div>
          <p className="mt-5 text-[11.5px] text-ink-3">
            {MATHKIT_REGISTRY.length} labs · {MATHKIT_DOMAINS.length} domains · built on the platform's GraphKit design
            system and KaTeX. {filtered.length} shown.
          </p>
        </footer>
      </div>
    </GkSurfaceProvider>
  );
}
