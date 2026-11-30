"use client";

/**
 * MplHeroViz — the Matplotlib course's signature hero.
 *
 * Design language: the shared "instrument screen" (always-dark canvas,
 * drafting grid, ambient glows, gradient-stroked curve from real sampled
 * mathematics, floating compact panels with gentle bob — CSS-only motion,
 * disabled under prefers-reduced-motion).
 *
 * The hero is a stylized Figure being assembled: an Axes panel with a real
 * sampled curve (three damped sine waves, computed here), ticks, an
 * annotation pointing at the peak, and the canonical first line of
 * matplotlib code floating beside it.
 */
import { cn } from "@/lib/utils";

/** Points of three damped sine curves — real math, computed at render. */
function sampleCurve(k: number, phase: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const y = Math.exp(-k * x) * Math.sin(2 * Math.PI * (1.6 * x + phase));
    pts.push([x, y]);
  }
  return pts;
}

function curvePath(pts: Array<[number, number]>, x0: number, y0: number, w: number, h: number): string {
  return pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${(x0 + x * w).toFixed(1)},${(y0 - y * h).toFixed(1)}`)
    .join(" ");
}

export function MplHeroViz({ className }: { className?: string }) {
  const a = sampleCurve(1.1, 0);
  const b = sampleCurve(1.6, 0.18);
  const c = sampleCurve(2.1, 0.36);

  // the peak of curve a (its first maximum) — found, not eyeballed
  let peak: [number, number] = a[0];
  for (const p of a) if (p[1] > peak[1]) peak = p;
  const peakX = 36 + peak[0] * 300;
  const peakY = 116 - peak[1] * 62;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-editor-border bg-editor-bg shadow-e3",
        className,
      )}
      aria-hidden="true"
    >
      {/* drafting grid */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="mpl-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0 L0 0 0 20" fill="none" stroke="#ffffff08" strokeWidth="1" />
          </pattern>
          <linearGradient id="mpl-line-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
          <linearGradient id="mpl-line-b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a5b4fc" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
          <linearGradient id="mpl-line-c" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#mpl-grid)" />
        {/* ambient glows */}
        <circle cx="330" cy="40" r="90" fill="#14b8a610" />
        <circle cx="60" cy="220" r="80" fill="#818cf810" />
      </svg>

      {/* the Axes panel */}
      <div className="absolute left-[7%] top-[20%] w-[62%] rounded-lg border border-white/15 bg-white/[0.03] p-1.5">
        <p className="px-2 pb-1 pt-0.5 text-center text-[10px] font-semibold tracking-wide text-editor-ink/80">
          Weekly orders — ax.set_title()
        </p>
        <svg viewBox="0 0 372 140" className="w-full">
          {/* axes */}
          <line x1="36" y1="126" x2="356" y2="126" stroke="#ffffff40" strokeWidth="1" />
          <line x1="36" y1="8" x2="36" y2="126" stroke="#ffffff40" strokeWidth="1" />
          {/* ticks */}
          {[0, 1, 2, 3, 4, 5].map((t) => (
            <g key={t}>
              <line x1={36 + t * 60} y1="126" x2={36 + t * 60} y2="130" stroke="#ffffff40" strokeWidth="1" />
              <text x={36 + t * 60} y="139" textAnchor="middle" className="fill-current text-[6.5px] text-editor-ink/70">
                {t}
              </text>
            </g>
          ))}
          {[1, 0, -1].map((t) => (
            <g key={t}>
              <line x1="32" y1={116 - t * 26} x2="36" y2={116 - t * 26} stroke="#ffffff40" strokeWidth="1" />
              <text x="28" y={118 - t * 26} textAnchor="end" className="fill-current text-[6.5px] text-editor-ink/70">
                {t}
              </text>
            </g>
          ))}
          {/* gridlines */}
          {[90, 64, 38].map((y) => (
            <line key={y} x1="36" y1={y} x2="356" y2={y} stroke="#ffffff10" strokeWidth="0.8" />
          ))}
          {/* the three Line2D artists (real sampled math) */}
          <path d={curvePath(a, 36, 116, 300, 62)} fill="none" stroke="url(#mpl-line-a)" strokeWidth="2" strokeLinecap="round" />
          <path d={curvePath(b, 36, 116, 300, 62)} fill="none" stroke="url(#mpl-line-b)" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
          <path d={curvePath(c, 36, 116, 300, 62)} fill="none" stroke="url(#mpl-line-c)" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          {/* the annotation: arrow to the peak of curve a */}
          <line x1={peakX + 26} y1={peakY - 22} x2={peakX + 3} y2={peakY - 4} stroke="#5eead4" strokeWidth="1" />
          <path d={`M${peakX + 26},${peakY - 22} l-5,1 l2,4 z`} fill="#5eead4" />
          <circle cx={peakX} cy={peakY} r="3.4" fill="#5eead4" stroke="#0f172a" strokeWidth="1" />
          <text x={peakX + 30} y={peakY - 24} className="fill-current text-[7px] font-semibold text-teal-300">
            annotate()
          </text>
        </svg>
        {/* legend — top-right inside the panel (curves have decayed there) */}
        <div className="absolute right-3 top-8 space-y-1 rounded border border-white/10 bg-black/40 px-2 py-1.5">
          {[
            ["#2dd4bf", "durian"],
            ["#818cf8", "mango"],
            ["#fb923c", "pineapple"],
          ].map(([color, label]) => (
            <p key={label} className="flex items-center gap-1.5 text-[8px] text-editor-ink/90">
              <span className="inline-block h-0.5 w-3.5 rounded" style={{ backgroundColor: color }} />
              {label}
            </p>
          ))}
        </div>
      </div>

      {/* floating code chip */}
      <div className="dv-float absolute bottom-[7%] left-[6%] rounded-lg border border-white/10 bg-black/45 px-3 py-2 backdrop-blur-sm">
        <p className="font-mono text-[10.5px] leading-relaxed text-editor-ink">
          <span className="text-violet-300">fig, ax</span> = plt.subplots()
        </p>
        <p className="font-mono text-[10.5px] leading-relaxed text-editor-ink/70">
          ax.plot(x, y, label=<span className="text-emerald-300">&quot;durian&quot;</span>)
        </p>
      </div>

      {/* floating readout chip — bottom-right, clear of the panel */}
      <div className="dv-float absolute bottom-[8%] right-[6%] rounded-lg border border-white/10 bg-black/45 px-3 py-2 text-right backdrop-blur-sm" style={{ animationDelay: "1.6s" }}>
        <p className="text-[9px] uppercase tracking-widest text-editor-ink/50">matplotlib</p>
        <p className="font-mono text-[13px] font-bold text-teal-300">3.8.4</p>
        <p className="text-[8.5px] text-editor-ink/50">figures render live in your browser</p>
      </div>
    </div>
  );
}
