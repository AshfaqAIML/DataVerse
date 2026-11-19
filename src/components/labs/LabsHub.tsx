"use client";

/**
 * LabsHub — the Learning Laboratories index. Every entry is a real,
 * working environment on the platform; the hub is honest about what
 * each lab runs on.
 */
import { ArrowRight, BarChart3, FlaskConical, Play, Sigma, Table2, Terminal } from "lucide-react";

const LABS = [
  {
    id: "classical-ai-lab",
    name: "The Classical AI Laboratory",
    desc: "Nine genuine algorithm environments — search, heuristics, game trees, CSPs, logic, expert systems, planning, Bayesian networks and fuzzy control. Every frontier, window, domain and posterior is computed live.",
    engine: "in-browser algorithms",
    hash: "#/classical/lab",
    icon: FlaskConical,
    hue: "var(--dv-viz-3)",
  },
  {
    id: "python-playground",
    name: "Python Playground",
    desc: "A full Python interpreter in your browser — write, run and check code for every course exercise. The engine loads once, then every run is local.",
    engine: "Python (WebAssembly)",
    hash: "#/playground",
    icon: Terminal,
    hue: "var(--dv-viz-1)",
  },
  {
    id: "numpy-playground",
    name: "NumPy Playground",
    desc: "The Python engine plus the real NumPy — the same build the NumPy course's outputs are verified against.",
    engine: "Python + NumPy (WebAssembly)",
    hash: "#/numpy/playground",
    icon: Play,
    hue: "var(--dv-viz-5)",
  },
  {
    id: "chart-playground",
    name: "The Chart Playground",
    desc: "Pick a dataset or upload your own CSV, then bend every encoding decision — chart type, mapping, aggregation, colours, labels — with the chart answering live. Compare two encodings side by side, then switch to Interpret and prove you can read charts, not just build them.",
    engine: "live SVG chart engine",
    hash: "#/viz/playground",
    icon: BarChart3,
    hue: "var(--dv-viz-6)",
  },
  {
    id: "sql-lab",
    name: "SQL Laboratory",
    desc: "A real PostgreSQL in your browser against the course's databases — every query in the SQL course runs here, plus your own against the ecommerce dataset.",
    engine: "PostgreSQL (pglite)",
    hash: "#/sql/lab",
    icon: Table2,
    hue: "var(--dv-viz-7)",
  },
  {
    id: "math-labs",
    name: "Mathematics Laboratories",
    desc: "Interactive function graphing and the staged concept labs — drag coefficients, watch limits converge, feel the derivative.",
    engine: "in-browser labs",
    hash: "#/math",
    icon: Sigma,
    hue: "var(--dv-viz-2)",
  },
] as const;

export function LabsHub({ navigate }: { navigate: (hash: string) => void }) {
  return (
    <div className="min-w-0 space-y-7">
      <header className="max-w-2xl">
        <p className="eyebrow">Practice, honestly</p>
        <h1 className="t-page mt-2 text-ink">The Learning Laboratories</h1>
        <p className="t-body mt-3">
          Every lab below is a real environment running in your browser — no sandboxes pretending, no output
          screenshots. When a course says &ldquo;run it&rdquo;, this is where it runs.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => navigate(lab.hash)}
              className="group flex flex-col rounded-2xl border border-border-subtle bg-surface p-5 text-left shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-e2"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `color-mix(in srgb, ${lab.hue} 12%, transparent)` }}
                >
                  <Icon className="h-5 w-5" style={{ color: lab.hue }} />
                </span>
                <ArrowRight className="h-4 w-4 text-ink-3 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <p className="t-item mt-4 text-ink group-hover:text-primary">{lab.name}</p>
              <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-ink-3">{lab.desc}</p>
              <p className="mt-4 flex items-center gap-1.5 border-t border-border-subtle pt-3 font-mono text-[10.5px] uppercase tracking-wider text-ink-3">
                <FlaskConical className="h-3.5 w-3.5" />
                {lab.engine}
              </p>
            </button>
          );
        })}
      </div>

      <p className="text-center text-[12.5px] text-ink-3">
        The Classical AI course&apos;s try-it exercises and projects run in the Python Playground — the same engine,
        loaded from any lesson.
      </p>
    </div>
  );
}
