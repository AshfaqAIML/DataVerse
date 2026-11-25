"use client";

/**
 * mlviz/studio.tsx — the Machine Learning Laboratory.
 *
 *   #/mllab                    the four benches, with search
 *   #/mllab/<bench>           one bench
 *   #/mllab/<bench>/<id>      one demonstration, full width, with prev/next
 *
 * The laboratory is the interactive home of the bench demos; the same demos
 * are embedded into subject pages and lessons through the registry, so the
 * studio is a workspace, not a disconnected gallery.
 */

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, Microscope, Search } from "lucide-react";
import { ML_DEMOS, demosOfBench, findMLDemo, type MLDemo } from "./registry";
import { BENCH_META, type BenchId } from "./shared";
import { cn } from "@/lib/utils";

const BENCHES: BenchId[] = ["supervised", "unsupervised", "evaluation", "deep"];

export function MLLaboratory({
  bench,
  demo,
  navigate,
}: {
  bench?: string;
  demo?: string;
  navigate: (hash: string) => void;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      {demo ? <DemoView benchId={bench} demoId={demo} navigate={navigate} /> : <Catalogue activeBench={bench} navigate={navigate} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// catalogue
// ---------------------------------------------------------------------------

function Catalogue({ activeBench, navigate }: { activeBench?: string; navigate: (hash: string) => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const benches = useMemo(() => {
    return BENCHES.map((b) => {
      if (activeBench && activeBench !== b) return null;
      const demos = demosOfBench(b).filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          d.blurb.toLowerCase().includes(q) ||
          d.tags.some((t) => t.includes(q)),
      );
      return { b, demos };
    }).filter((s): s is { b: BenchId; demos: MLDemo[] } => !!s && s.demos.length > 0);
  }, [q, activeBench]);

  const total = benches.reduce((p, s) => p + s.demos.length, 0);

  return (
    <div>
      <header className="mb-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-viz-4">DataVerse Academy · Learning Laboratories</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-ink sm:text-[44px]">
              Machine Learning Laboratory
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              {ML_DEMOS.length} interactive benches of the algorithms you are learning — supervised fits, unsupervised
              structure, evaluation discipline and deep learning internals. Every boundary, curve, tree and gradient
              you see is computed live by a real implementation; nothing is a canned illustration.
            </p>
          </div>
          <label className="relative">
            <span className="sr-only">Search demonstrations</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search demos…"
              aria-label="Search demonstrations"
              className="w-60 rounded-xl border border-border-subtle bg-surface py-2 pl-9 pr-3 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-viz-4/60 focus:outline-none"
            />
          </label>
        </div>
        {activeBench && (
          <button
            type="button"
            onClick={() => navigate("#/mllab")}
            className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-viz-4 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> all benches
          </button>
        )}
        {q && <p className="mt-4 text-[12.5px] text-ink-3">{total} demonstration{total === 1 ? "" : "s"} match “{query}”.</p>}
      </header>

      <div className="space-y-12">
        {benches.map(({ b, demos }) => {
          const meta = BENCH_META[b];
          return (
            <section key={b} aria-labelledby={`bench-${b}`}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-3">
                <div className="min-w-0">
                  <h2 id={`bench-${b}`} className="flex items-center gap-2.5 text-xl font-semibold text-ink">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: meta.accent, boxShadow: `0 0 12px ${meta.accent}` }}
                      aria-hidden
                    />
                    {meta.label}
                    <span className="rounded-md bg-surface-inset px-2 py-0.5 font-mono text-[11px] font-normal text-ink-3">
                      {demos.length} demos
                    </span>
                  </h2>
                  <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-ink-2">{meta.blurb}</p>
                </div>
              </div>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {demos.map((d) => (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`#/mllab/${d.bench}/${d.id}`)}
                      className="group h-full w-full rounded-xl border border-border-subtle bg-surface p-4 text-left transition-colors hover:border-viz-4/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-ink group-hover:text-viz-4">{d.title}</span>
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2">{d.blurb}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {d.tags.map((t) => (
                          <span key={t} className="rounded-full bg-surface-inset px-2 py-0.5 font-mono text-[10px] text-ink-3">
                            {t}
                          </span>
                        ))}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// one demo, full width
// ---------------------------------------------------------------------------

function DemoView({ benchId, demoId, navigate }: { benchId?: string; demoId: string; navigate: (hash: string) => void }) {
  const demo = findMLDemo(benchId, demoId);
  if (!demo) {
    return (
      <div className="rounded-2xl border border-dashed border-border-subtle bg-surface-inset/50 px-6 py-16 text-center">
        <p className="text-[14px] font-semibold text-ink-2">That demonstration does not exist.</p>
        <button
          type="button"
          onClick={() => navigate("#/mllab")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-viz-4/15 px-3 py-1.5 text-[12.5px] font-semibold text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> back to the laboratory
        </button>
      </div>
    );
  }
  const meta = BENCH_META[demo.bench];
  const siblings = demosOfBench(demo.bench);
  const idx = siblings.findIndex((d) => d.id === demo.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const Component = demo.component;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
          <button type="button" onClick={() => navigate("#/mllab")} className="font-medium hover:text-ink">
            ML Laboratory
          </button>
          <ChevronRight className="h-3.5 w-3.5" />
          <button type="button" onClick={() => navigate(`#/mllab/${demo.bench}`)} className="font-medium" style={{ color: meta.accent }}>
            {meta.label}
          </button>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-ink">{demo.title}</span>
        </div>
        <span className="flex items-center gap-2 font-mono text-[11.5px] tabular-nums text-ink-3">
          <Microscope className="h-3.5 w-3.5" aria-hidden />
          {String(idx + 1).padStart(2, "0")} / {String(siblings.length).padStart(2, "0")}
        </span>
      </div>

      <Component />

      <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Demo navigation">
        {prev ? (
          <button
            type="button"
            onClick={() => navigate(`#/mllab/${prev.bench}/${prev.id}`)}
            className="group flex items-center gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 text-left transition-colors hover:border-viz-4/50"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-ink-3 transition-transform group-hover:-translate-x-0.5" />
            <span className="min-w-0">
              <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-ink-3">previous</span>
              <span className="block truncate text-[13px] font-semibold text-ink">{prev.title}</span>
            </span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            onClick={() => navigate(`#/mllab/${next.bench}/${next.id}`)}
            className={cn(
              "group flex items-center justify-end gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 text-right transition-colors hover:border-viz-4/50",
            )}
          >
            <span className="min-w-0">
              <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-ink-3">next</span>
              <span className="block truncate text-[13px] font-semibold text-ink">{next.title}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
      </nav>
    </div>
  );
}
