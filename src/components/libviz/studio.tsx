"use client";

/**
 * libviz/studio.tsx — the Library Studio: one page, four libraries,
 * forty-two interactive demonstrations.
 *
 *   #/libviz                the catalogue — sections, search, demo rows
 *   #/libviz/<lib>          one library's section
 *   #/libviz/<lib>/<id>     one demo, full width, with prev/next
 *
 * The whole studio shares a single Pyodide worker (PyRunnerProvider), so
 * pressing "run real Python" in any demo never spawns a second engine.
 */

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronRight, FlaskConical, Search } from "lucide-react";
import { LIB_DEMOS, LIB_META, demosOfLib, findDemo, type LibDemo } from "./registry";
import { LIB_TONE, PyRunnerProvider, type LibId } from "./shared";
import { cn } from "@/lib/utils";

export function LibraryStudio({
  lib,
  demo,
  navigate,
}: {
  lib?: string;
  demo?: string;
  navigate: (hash: string) => void;
}) {
  return (
    <PyRunnerProvider>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        {demo ? <DemoView libId={lib} demoId={demo} navigate={navigate} /> : <Catalogue activeLib={lib} navigate={navigate} />}
      </div>
    </PyRunnerProvider>
  );
}

// ---------------------------------------------------------------------------
// the catalogue
// ---------------------------------------------------------------------------

function Catalogue({ activeLib, navigate }: { activeLib?: string; navigate: (hash: string) => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sections = useMemo(() => {
    return LIB_META.map((meta) => {
      if (activeLib && activeLib !== meta.id) return null;
      const demos = demosOfLib(meta.id).filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          d.blurb.toLowerCase().includes(q) ||
          d.tags.some((t) => t.includes(q)),
      );
      return { meta, demos };
    }).filter((s): s is { meta: (typeof LIB_META)[number]; demos: LibDemo[] } => !!s && s.demos.length > 0);
  }, [q, activeLib]);

  const total = sections.reduce((p, s) => p + s.demos.length, 0);

  return (
    <div>
      {/* ---------------------------------------------------------- hero -- */}
      <header className="mb-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-viz-1">DataVerse Academy · Learning Laboratories</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-ink sm:text-[44px]">
              Library Studio
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              See inside the Python libraries you are learning. {LIB_DEMOS.length} interactive demonstrations of
              NumPy, pandas, the plotting stack and scikit-learn — every array, table, chart and model on screen is
              computed live from real operations, and every code panel can run in real Python right here in the page.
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
              className="w-60 rounded-xl border border-border-subtle bg-surface py-2 pl-9 pr-3 text-[12.5px] text-ink placeholder:text-ink-3 focus:border-viz-1/60 focus:outline-none"
            />
          </label>
        </div>
        {activeLib && (
          <button
            type="button"
            onClick={() => navigate("#/libviz")}
            className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-viz-1 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> all libraries
          </button>
        )}
        {q && <p className="mt-4 text-[12.5px] text-ink-3">{total} demonstration{total === 1 ? "" : "s"} match “{query}”.</p>}
      </header>

      {/* ------------------------------------------------------ sections -- */}
      <div className="space-y-12">
        {sections.map(({ meta, demos }) => (
          <section key={meta.id} aria-labelledby={`lib-${meta.id}`}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-3">
              <div className="min-w-0">
                <h2 id={`lib-${meta.id}`} className="flex items-center gap-2.5 text-xl font-semibold text-ink">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: meta.hue, boxShadow: `0 0 12px ${meta.hue}` }}
                    aria-hidden
                  />
                  {meta.label}
                  <span className="rounded-md bg-surface-inset px-2 py-0.5 font-mono text-[11px] font-normal text-ink-3">
                    {demos.length} demos
                  </span>
                </h2>
                <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-ink-2">{meta.description}</p>
              </div>
              <code className="hidden font-mono text-[11.5px] text-ink-3 md:block">{meta.import}</code>
            </div>

            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {demos.map((d, i) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`#/libviz/${d.lib}/${d.id}`)}
                    className="group flex w-full items-start gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-viz-1/50 hover:shadow-e2 focus-visible:border-viz-1/70 focus-visible:outline-none"
                  >
                    <span
                      className="mt-0.5 w-7 shrink-0 text-right font-mono text-[12px] tabular-nums"
                      style={{ color: meta.hue }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold leading-snug text-ink">{d.title}</span>
                      <span className="mt-1 block text-[12px] leading-snug text-ink-3">{d.blurb}</span>
                      <span className="mt-2 flex flex-wrap gap-1">
                        {d.tags.map((t) => (
                          <span key={t} className="rounded bg-surface-inset px-1.5 py-0.5 font-mono text-[10px] text-ink-3">
                            {t}
                          </span>
                        ))}
                      </span>
                    </span>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {sections.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-surface-inset/50 px-6 py-16 text-center">
            <FlaskConical className="mx-auto h-8 w-8 text-ink-3" />
            <p className="mt-3 text-[14px] font-semibold text-ink-2">No demonstrations match that search.</p>
            <p className="mt-1 text-[12.5px] text-ink-3">Try “broadcast”, “groupby”, “heatmap”, “clustering”…</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// one demo, full width
// ---------------------------------------------------------------------------

function DemoView({ libId, demoId, navigate }: { libId?: string; demoId: string; navigate: (hash: string) => void }) {
  const demo = findDemo(libId, demoId);
  if (!demo) {
    return (
      <div className="rounded-2xl border border-dashed border-border-subtle bg-surface-inset/50 px-6 py-16 text-center">
        <p className="text-[14px] font-semibold text-ink-2">That demonstration does not exist.</p>
        <button
          type="button"
          onClick={() => navigate("#/libviz")}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-viz-1/15 px-3 py-1.5 text-[12.5px] font-semibold text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> back to the Library Studio
        </button>
      </div>
    );
  }
  const meta = LIB_META.find((m) => m.id === demo.lib)!;
  const siblings = demosOfLib(demo.lib);
  const idx = siblings.findIndex((d) => d.id === demo.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const Component = demo.component;
  const tone = LIB_TONE[demo.lib];

  return (
    <div>
      {/* breadcrumb + position */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
          <button type="button" onClick={() => navigate("#/libviz")} className="font-medium hover:text-ink">
            Library Studio
          </button>
          <ChevronRight className="h-3.5 w-3.5" />
          <button
            type="button"
            onClick={() => navigate(`#/libviz/${demo.lib}`)}
            className="font-medium hover:text-ink"
            style={{ color: tone }}
          >
            {meta.label}
          </button>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-ink">{demo.title}</span>
        </div>
        <span className="font-mono text-[11.5px] tabular-nums text-ink-3">
          {String(idx + 1).padStart(2, "0")} / {String(siblings.length).padStart(2, "0")}
        </span>
      </div>

      {/* the demo itself */}
      <Component />

      {/* prev / next */}
      <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Demo navigation">
        {prev ? (
          <button
            type="button"
            onClick={() => navigate(`#/libviz/${prev.lib}/${prev.id}`)}
            className="group flex items-center gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 text-left transition-colors hover:border-viz-1/50"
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
            onClick={() => navigate(`#/libviz/${next.lib}/${next.id}`)}
            className={cn(
              "group flex items-center justify-end gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 text-right transition-colors hover:border-viz-1/50",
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
