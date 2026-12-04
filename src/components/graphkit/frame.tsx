"use client";

/**
 * graphkit/frame.tsx — the Advanced Visualization Design System chassis.
 *
 * Every GraphKit chart sits in the same layered anatomy:
 *
 *   GkFrame            the figure card: eyebrow chip + title + toolbar,
 *                      plot region, footer (legend · readouts · explanation)
 *     GkPlot           the SVG coordinate stage — responsive viewBox, fine
 *                      coordinate grid, elegant ticks, axis titles, optional
 *                      wheel-zoom + drag-pan with floating glass controls
 *       overlay        HTML layer over the SVG for tooltips & floating
 *                      annotations (GkTip, GkAnnotation, GkFloatPanel)
 *
 * Surface modes ("screen" / "paper") come from context (GkSurfaceProvider):
 *   screen — midnight instrument canvas: cosmetic drafting grid + ambient
 *            indigo/violet glows, fixed dark-tuned ink and series hues
 *   paper  — theme-following: currentColor ink, --dv-viz-* adaptive hues
 *
 * All motion is CSS-only (gk-* classes in globals.css) and disabled under
 * prefers-reduced-motion. Nothing here fabricates data — components compute
 * every plotted value and every readout from real input arrays.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { SCREEN, type GkSurfaceMode, seriesFor, fmtTick } from "./tokens";

export { seriesFor };

// ---------------------------------------------------------------------------
// Surface context
// ---------------------------------------------------------------------------

const GkSurfaceCtx = createContext<GkSurfaceMode>("screen");

export function GkSurfaceProvider({
  mode,
  children,
}: {
  mode: GkSurfaceMode;
  children: ReactNode;
}) {
  return <GkSurfaceCtx.Provider value={mode}>{children}</GkSurfaceCtx.Provider>;
}

export function useGkSurface(): GkSurfaceMode {
  return useContext(GkSurfaceCtx);
}

// ---------------------------------------------------------------------------
// Mapping + scales
// ---------------------------------------------------------------------------

export interface GkMap {
  W: number;
  H: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  padL: number;
  padR: number;
  padT: number;
  padB: number;
  toX: (x: number) => number;
  toY: (y: number) => number;
  fromX: (px: number) => number;
  fromY: (py: number) => number;
}

/** Nice tick step for a range targeting ~`target` ticks. */
export function niceStepFor(range: number, target = 8): number {
  if (!Number.isFinite(range) || range <= 0) return 1;
  const raw = range / Math.max(2, target);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = norm < 1.5 ? 1 : norm < 3.2 ? 2 : norm < 7.5 ? 5 : 10;
  return step * mag;
}

export function ticksBetween(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  if (step <= 0) return [min, max];
  const first = Math.ceil(min / step - 1e-9) * step;
  for (let v = first; v <= max + step * 1e-6; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

export function extentOf(values: number[]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return lo === Infinity ? [0, 1] : [lo, hi];
}

/** Expand an extent into nice padding (5% both sides, or zero-anchored). */
export function paddedExtent(values: number[], zeroAnchor = false): [number, number] {
  const [lo, hi] = extentOf(values);
  if (zeroAnchor && lo > 0) return [0, hi * 1.06 || 1];
  const pad = (hi - lo) * 0.06 || 0.5;
  return [lo - pad, hi + pad];
}

/** Catmull-Rom → cubic Bézier: the smooth-curve renderer for line/area paths. */
export function smoothPath(pts: Array<{ x: number; y: number }>, tension = 0.5): string {
  if (pts.length === 0) return "";
  if (pts.length <= 2) return pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2 * 0.5 * 2;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension * 2 * 0.5 * 2;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2 * 0.5 * 2;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension * 2 * 0.5 * 2;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Straight polyline path. */
export function linePath(pts: Array<{ x: number; y: number }>): string {
  return pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
}

/** Convert data-space points to pixel-space via a mapping. */
export function px(m: GkMap, pts: Array<{ x: number; y: number }>): Array<{ x: number; y: number }> {
  return pts.map((p) => ({ x: m.toX(p.x), y: m.toY(p.y) }));
}

// ---------------------------------------------------------------------------
// GkFrame — the figure card
// ---------------------------------------------------------------------------

export function GkFrame({
  eyebrow,
  tone,
  title,
  subtitle,
  toolbar,
  legend,
  readouts,
  explanation,
  footer,
  surface,
  className,
  children,
}: {
  /** Small uppercase domain chip, e.g. "Statistics". */
  eyebrow?: string;
  /** Chip + annotation accent (CSS color; defaults to indigo). */
  tone?: string;
  title: string;
  subtitle?: string;
  /** Header-right controls (GkToolButton etc.). */
  toolbar?: ReactNode;
  legend?: ReactNode;
  readouts?: ReactNode;
  explanation?: ReactNode;
  footer?: ReactNode;
  /** Force a surface mode for this figure (default: inherited context). */
  surface?: GkSurfaceMode;
  className?: string;
  children: ReactNode;
}) {
  const inherited = useGkSurface();
  const mode = surface ?? inherited;
  const accent = tone ?? "var(--dv-viz-1)";
  return (
    <GkSurfaceProvider mode={mode}>
      <figure
        className={cn(
          "overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-e3",
          className,
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border-subtle px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              {eyebrow && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
                  style={{
                    color: accent,
                    background: `color-mix(in srgb, ${accent} 12%, transparent)`,
                    border: `1px solid color-mix(in srgb, ${accent} 38%, transparent)`,
                  }}
                >
                  {eyebrow}
                </span>
              )}
              <figcaption className="truncate text-[15px] font-semibold leading-tight text-ink">
                {title}
              </figcaption>
            </div>
            {subtitle && <p className="mt-0.5 text-xs leading-snug text-ink-3">{subtitle}</p>}
          </div>
          {toolbar && <div className="flex shrink-0 items-center gap-1.5">{toolbar}</div>}
        </div>
        <div className="p-4 sm:p-5">{children}</div>
        {(legend || readouts || explanation) && (
          <div className="space-y-3 border-t border-border-subtle px-5 py-3.5">
            {legend}
            {readouts}
            {explanation && (
              <p className="rounded-xl bg-surface-inset px-4 py-3 text-[12.5px] leading-relaxed text-ink-2">
                {explanation}
              </p>
            )}
          </div>
        )}
        {footer}
      </figure>
    </GkSurfaceProvider>
  );
}

// ---------------------------------------------------------------------------
// GkToolButton — compact toolbar button for the frame header
// ---------------------------------------------------------------------------

export function GkToolButton({
  label,
  onClick,
  active,
  children,
  disabled,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-lg border text-[11px] font-semibold transition-colors",
        active
          ? "border-viz-1/50 bg-viz-1/12 text-viz-1"
          : "border-border-subtle bg-surface text-ink-3 hover:border-border hover:text-ink",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// GkPlot — the coordinate stage
// ---------------------------------------------------------------------------

export interface GkZoomSpec {
  /** Absolute x bounds zooming can never escape. */
  limits: [number, number];
  /** Initial domain (defaults to the plot's x domain). */
  initial?: [number, number];
  /** Notified on every domain change (readouts, external controls). */
  onDomain?: (d: [number, number]) => void;
}

type GridDensity = "fine" | "standard" | "off";

export function GkPlot({
  xMin,
  xMax,
  yMin,
  yMax,
  xLabel,
  yLabel,
  aspect = 1.6,
  grid = "standard",
  ariaLabel,
  onPointer,
  overlay,
  zoom,
  status = "ready",
  emptyLabel,
  loadingLabel,
  xTicks,
  yTicks,
  xTickFormat,
  yTickFormat,
  children,
}: {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel?: string;
  yLabel?: string;
  aspect?: number;
  grid?: GridDensity;
  ariaLabel: string;
  /** SVG pointer events with the mapping (hover tracking). */
  onPointer?: (e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => void;
  /** HTML layer over the plot: tooltips, floating annotations, panels. */
  overlay?: (m: GkMap) => ReactNode;
  /** Enable wheel-zoom + drag-pan + floating zoom controls. */
  zoom?: GkZoomSpec;
  status?: "ready" | "loading" | "empty";
  emptyLabel?: string;
  loadingLabel?: string;
  /** Override computed axis ticks (e.g. powers of ten, category indices). */
  xTicks?: number[];
  yTicks?: number[];
  xTickFormat?: (v: number) => string;
  yTickFormat?: (v: number) => string;
  children: (m: GkMap) => ReactNode;
}) {
  const mode = useGkSurface();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef<SVGSVGElement | null>(null);

  /* a11y (UX-06): role="img" makes the chart's descendants presentational,
     which hides focusable data points (GlowDot hotspots) from assistive
     tech — a nested-interactive violation. When the rendered chart contains
     focusable content, switch the SVG to role="group" (aria-label stays
     valid; children stay in the accessibility tree). */
  const [hasFocusableChild, setHasFocusableChild] = useState(false);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    setHasFocusableChild(
      !!svg.querySelector('[tabindex]:not([tabindex="-1"]), button, a[href], input, select, textarea'),
    );
  });

  // ---- zoom/pan domain ----------------------------------------------------
  const [domain, setDomain] = useState<[number, number]>(
    zoom?.initial ?? [xMin, xMax],
  );
  const domainRef = useRef(domain);
  domainRef.current = domain;
  useEffect(() => {
    setDomain(zoom?.initial ?? [xMin, xMax]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xMin, xMax]);
  useEffect(() => {
    zoom?.onDomain?.(domain);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain]);

  const effXMin = zoom ? domain[0] : xMin;
  const effXMax = zoom ? domain[1] : xMax;

  const applyDomain = useCallback(
    (next: [number, number]) => {
      if (!zoom) return;
      const [lo, hi] = zoom.limits;
      const full = hi - lo;
      let span = Math.min(Math.max(next[1] - next[0], full * 0.02), full);
      let a = next[0];
      let b = a + span;
      if (a < lo) {
        a = lo;
        b = a + span;
      }
      if (b > hi) {
        b = hi;
        a = b - span;
      }
      setDomain([a, b]);
    },
    [zoom],
  );

  const zoomAt = useCallback(
    (factor: number, anchorDataX: number) => {
      const [a, b] = domainRef.current;
      const na = anchorDataX - (anchorDataX - a) * factor;
      const nb = anchorDataX + (b - anchorDataX) * factor;
      applyDomain([na, nb]);
    },
    [applyDomain],
  );

  // ---- geometry ------------------------------------------------------------
  const W = 680;
  const H = Math.round(W / aspect);
  const padL = yLabel ? 50 : 34;
  const padR = 16;
  const padT = 16;
  const padB = xLabel ? 38 : 30;
  const toX = useCallback(
    (x: number) => padL + ((x - effXMin) / (effXMax - effXMin)) * (W - padL - padR),
    [effXMin, effXMax, padL, padR, W],
  );
  const toY = useCallback(
    (y: number) => H - padB - ((y - yMin) / (yMax - yMin)) * (H - padT - padB),
    [yMin, yMax, padB, padT, H],
  );
  const fromX = useCallback(
    (pxv: number) => effXMin + ((pxv - padL) / (W - padL - padR)) * (effXMax - effXMin),
    [effXMin, effXMax, padL, padR, W],
  );
  const fromY = useCallback(
    (pyv: number) => yMin + ((H - padB - pyv) / (H - padT - padB)) * (yMax - yMin),
    [yMin, yMax, padB, padT, H],
  );
  const m: GkMap = {
    W, H, xMin: effXMin, xMax: effXMax, yMin, yMax, padL, padR, padT, padB,
    toX, toY, fromX, fromY,
  };

  // ---- pointer → data coordinates helper ------------------------------------
  const eventDataX = useCallback(
    (clientX: number) => {
      const svg = svgRef.current;
      if (!svg) return effXMin;
      const rect = svg.getBoundingClientRect();
      const pxv = ((clientX - rect.left) / rect.width) * W;
      return fromX(Math.max(padL, Math.min(W - padR, pxv)));
    },
    [fromX, effXMin, W, padL, padR],
  );

  // ---- native wheel zoom (non-passive, so the page never scrolls) -----------
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !zoom) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.deltaY < 0 ? 0.84 : 1.19, eventDataX(e.clientX));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoom, zoomAt, eventDataX]);

  // ---- drag pan ---------------------------------------------------------------
  const panRef = useRef<{ px: number; domain: [number, number]; moved: boolean } | null>(null);
  const [panning, setPanning] = useState(false);
  const onPanDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!zoom) return;
    if ((e.target as Element).closest("[data-gk-nodrag]")) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    panRef.current = { px: e.clientX, domain: domainRef.current, moved: false };
    setPanning(true);
  };
  const onPanMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    onPointer?.(e, m);
    const st = panRef.current;
    if (!st || !zoom) return;
    const svg = svgRef.current;
    if (!svg) return;
    const dxPx = e.clientX - st.px;
    if (Math.abs(dxPx) < 4 && !st.moved) return;
    st.moved = true;
    const rect = svg.getBoundingClientRect();
    const dxData = (dxPx / rect.width) * (st.domain[1] - st.domain[0]);
    applyDomain([st.domain[0] - dxData, st.domain[1] - dxData]);
  };
  const onPanUp = () => {
    panRef.current = null;
    setPanning(false);
  };

  // ---- grid + ticks ----------------------------------------------------------
  const gridLines: ReactNode[] = [];
  const ink = mode === "screen" ? SCREEN.dim : undefined;
  const gridColor = mode === "screen" ? SCREEN.grid : "currentColor";
  const majorColor = mode === "screen" ? SCREEN.gridMajor : "currentColor";
  const xTickVals = xTicks ?? ticksBetween(effXMin, effXMax, niceStepFor(effXMax - effXMin, 8));
  const yTickVals = yTicks ?? ticksBetween(yMin, yMax, niceStepFor(yMax - yMin, 5));
  const xStep = xTicks ? Infinity : niceStepFor(effXMax - effXMin, 8);
  const yStep = yTicks ? Infinity : niceStepFor(yMax - yMin, 5);
  if (grid !== "off" && status === "ready") {
    const minor = grid === "fine";
    if (minor && !xTicks) {
      const hstep = niceStepFor(effXMax - effXMin, 8) / 2;
      for (const gx of ticksBetween(effXMin, effXMax, hstep))
        if (Math.abs(gx % (hstep * 2)) > hstep * 1e-6 && Math.abs(gx) > hstep * 1e-6)
          gridLines.push(
            <line key={`mx${gx}`} x1={toX(gx)} y1={toY(yMin)} x2={toX(gx)} y2={toY(yMax)} stroke={gridColor} strokeWidth={0.5} opacity={mode === "screen" ? 0.55 : 0.07} />,
          );
    }
    if (minor && !yTicks) {
      const vstep = niceStepFor(yMax - yMin, 5) / 2;
      for (const gy of ticksBetween(yMin, yMax, vstep))
        if (Math.abs(gy % (vstep * 2)) > vstep * 1e-6 && Math.abs(gy) > vstep * 1e-6)
          gridLines.push(
            <line key={`my${gy}`} x1={toX(effXMin)} y1={toY(gy)} x2={toX(effXMax)} y2={toY(gy)} stroke={gridColor} strokeWidth={0.5} opacity={mode === "screen" ? 0.55 : 0.07} />,
          );
    }
    for (const gx of xTickVals) {
      const isZero = Math.abs(gx) < (Number.isFinite(xStep) ? xStep : Infinity) * 1e-6;
      gridLines.push(
        <line key={`gx${gx}`} x1={toX(gx)} y1={toY(yMin)} x2={toX(gx)} y2={toY(yMax)} stroke={isZero ? majorColor : gridColor} strokeWidth={isZero ? 1 : 0.6} opacity={isZero ? 0.9 : mode === "screen" ? 1 : 0.13} />,
      );
    }
    for (const gy of yTickVals) {
      const isZero = Math.abs(gy) < (Number.isFinite(yStep) ? yStep : Infinity) * 1e-6;
      gridLines.push(
        <line key={`gy${gy}`} x1={toX(effXMin)} y1={toY(gy)} x2={toX(effXMax)} y2={toY(gy)} stroke={isZero ? majorColor : gridColor} strokeWidth={isZero ? 1 : 0.6} opacity={isZero ? 0.9 : mode === "screen" ? 1 : 0.13} />,
      );
    }
  }

  const tickText = mode === "screen" ? { fill: SCREEN.dim } : undefined;

  /* a11y (UX-06): the chart viewport pans horizontally (gk-scroll sets
     overflow-x: auto) — tabIndex keeps it keyboard-scrollable (WCAG 2.1.1). */
  return (
    <div
      className={cn(
        "gk-scroll relative overflow-hidden rounded-xl",
        mode === "screen" ? "gk-screen" : "border border-border-subtle bg-surface-inset",
      )}
      tabIndex={0}
      style={panning ? { cursor: "grabbing" } : zoom ? { cursor: "grab" } : undefined}
    >
      {/* ambient background: drafting texture + glows (screen mode only) */}
      {mode === "screen" && (
        <>
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <pattern id={`gk-tex${uid}`} width="26" height="26" patternUnits="userSpaceOnUse">
                <path d="M 26 0 L 0 0 0 26" fill="none" stroke="rgba(129,137,223,0.055)" strokeWidth="1" />
              </pattern>
              <radialGradient id={`gk-glowA${uid}`} cx="22%" cy="12%" r="55%">
                <stop offset="0%" stopColor="#8189DF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#8189DF" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`gk-glowB${uid}`} cx="84%" cy="88%" r="60%">
                <stop offset="0%" stopColor="#A98BDF" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#A98BDF" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill={`url(#gk-tex${uid})`} />
            <rect width="100%" height="100%" fill={`url(#gk-glowA${uid})`} />
            <rect width="100%" height="100%" fill={`url(#gk-glowB${uid})`} />
          </svg>
        </>
      )}

      {status === "ready" ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role={hasFocusableChild ? "group" : "img"}
          aria-label={ariaLabel}
          style={{ width: "100%", height: "auto", display: "block", userSelect: "none", touchAction: zoom ? "none" : undefined }}
          onPointerDown={zoom ? onPanDown : onPointer ? (e) => onPointer(e, m) : undefined}
          onPointerMove={zoom ? onPanMove : onPointer ? (e) => onPointer(e, m) : undefined}
          onPointerUp={zoom ? onPanUp : onPointer ? (e) => onPointer(e, m) : undefined}
          onPointerLeave={onPointer ? (e) => onPointer(e, m) : undefined}
          onDoubleClick={zoom ? () => setDomain(zoom.initial ?? [xMin, xMax]) : undefined}
        >
          {gridLines}
          {children(m)}
          {/* tick labels along the frame edges */}
          <g>
            {xTickVals.map((gx) => (
              <text key={`tx${gx}`} x={toX(gx)} y={H - padB + 15} textAnchor="middle" className="fill-current font-mono text-[9.5px] tabular opacity-60" style={tickText ? { fill: SCREEN.dim, opacity: 0.9 } : undefined}>
                {xTickFormat ? xTickFormat(gx) : fmtTick(gx)}
              </text>
            ))}
            {yTickVals.map((gy) => (
              <text key={`ty${gy}`} x={padL - 8} y={toY(gy) + 3.2} textAnchor="end" className="fill-current font-mono text-[9.5px] tabular opacity-60" style={tickText ? { fill: SCREEN.dim, opacity: 0.9 } : undefined}>
                {yTickFormat ? yTickFormat(gy) : fmtTick(gy)}
              </text>
            ))}
          </g>
          {/* hairline plot frame */}
          <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} fill="none" stroke={ink ?? "currentColor"} strokeWidth={1} opacity={mode === "screen" ? 0.28 : 0.16} />
          {xLabel && (
            <text x={(padL + W - padR) / 2} y={H - 6} textAnchor="middle" className="fill-current text-[10.5px] font-semibold opacity-70" style={tickText ? { fill: SCREEN.dim, opacity: 0.85 } : undefined}>
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text x={13} y={(padT + H - padB) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(padT + H - padB) / 2})`} className="fill-current text-[10.5px] font-semibold opacity-70" style={tickText ? { fill: SCREEN.dim, opacity: 0.85 } : undefined}>
              {yLabel}
            </text>
          )}
        </svg>
      ) : status === "loading" ? (
        <GkSkeleton label={loadingLabel} aspect={W / H} />
      ) : (
        <GkEmptyPlot label={emptyLabel} aspect={W / H} />
      )}

      {/* floating zoom cluster (screen glass) */}
      {zoom && status === "ready" && (
        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-0.5 rounded-lg border border-white/10 bg-black/45 p-0.5 backdrop-blur-sm">
          <button type="button" aria-label="Zoom in" title="Zoom in (+)" onClick={() => zoomAt(0.7, (domainRef.current[0] + domainRef.current[1]) / 2)} className="grid h-6 w-6 place-items-center rounded-md text-[13px] font-semibold text-slate-200 hover:bg-white/10">
            +
          </button>
          <button type="button" aria-label="Zoom out" title="Zoom out (−)" onClick={() => zoomAt(1.42, (domainRef.current[0] + domainRef.current[1]) / 2)} className="grid h-6 w-6 place-items-center rounded-md text-[13px] font-semibold text-slate-200 hover:bg-white/10">
            −
          </button>
          <button type="button" aria-label="Reset zoom" title="Reset view (double-click)" onClick={() => setDomain(zoom.initial ?? [xMin, xMax])} className="grid h-6 w-6 place-items-center rounded-md text-[11px] font-semibold text-slate-200 hover:bg-white/10">
            ⤢
          </button>
        </div>
      )}

      {status === "ready" && overlay && (
        <div className="pointer-events-none absolute inset-0">{overlay(m)}</div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading / empty states
// ---------------------------------------------------------------------------

function GkSkeleton({ label, aspect }: { label?: string; aspect: number }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: String(aspect) }} role="status" aria-live="polite">
      <div className="dv-skel absolute inset-3 rounded-lg" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[10.5px] text-slate-300 backdrop-blur-sm">
          {label ?? "loading data…"}
        </span>
      </div>
    </div>
  );
}

function GkEmptyPlot({ label, aspect }: { label?: string; aspect: number }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: String(aspect) }}>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <svg width="46" height="34" viewBox="0 0 46 34" className="mx-auto opacity-40" aria-hidden="true">
            <path d="M4 26 L14 16 L22 22 L34 8 L42 13" fill="none" stroke="#A98BDF" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="34" cy="8" r="2.4" fill="#A98BDF" />
          </svg>
          <p className="mt-2 text-[12px] font-medium text-ink-3">{label ?? "no data to plot yet"}</p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tooltip + annotations (HTML overlay layer)
// ---------------------------------------------------------------------------

/** A tooltip pinned by viewBox pixels; flips below / aligns edges near borders. */
export function GkTip({
  px: pxv,
  py: pyv,
  W,
  H,
  children,
}: {
  px: number;
  py: number;
  W: number;
  H: number;
  children: ReactNode;
}) {
  const below = pyv < 74;
  const leftPct = Math.min(Math.max((pxv / W) * 100, 12), 88);
  const style: CSSProperties = {
    position: "absolute",
    left: `${leftPct}%`,
    top: `${(pyv / H) * 100}%`,
    transform: below
      ? "translate(-50%, 14px)"
      : "translate(-50%, calc(-100% - 12px))",
    pointerEvents: "none",
  };
  return (
    <div
      style={style}
      className="z-20 whitespace-nowrap rounded-lg border border-white/12 bg-black/70 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md"
    >
      {children}
    </div>
  );
}

/** A floating annotation chip tethered to a data point (violet highlight). */
export function GkAnnotation({
  m,
  x,
  y,
  label,
  sub,
  dy = -34,
  dx = 0,
}: {
  m: GkMap;
  x: number;
  y: number;
  label: string;
  sub?: string;
  /** vertical offset in viewBox px (negative = above the point) */
  dy?: number;
  dx?: number;
}) {
  const pxv = m.toX(x);
  const pyv = m.toY(y);
  const leftPct = Math.min(Math.max(((pxv + dx) / m.W) * 100, 10), 90);
  const topPct = Math.min(Math.max(((pyv + dy) / m.H) * 100, 6), 94);
  return (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg border px-2.5 py-1.5 text-left shadow-e2"
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        borderColor: "color-mix(in srgb, #A98BDF 45%, transparent)",
        background: "color-mix(in srgb, #161926 88%, transparent)",
        backdropFilter: "blur(6px)",
      }}
    >
      <div className="font-mono text-[11px] font-semibold text-violet-200">{label}</div>
      {sub && <div className="mt-0.5 font-mono text-[10px] text-slate-400">{sub}</div>}
    </div>
  );
}

/** A compact floating stats panel pinned inside the plot (top-left default). */
export function GkFloatPanel({
  title,
  children,
  style,
}: {
  title: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="pointer-events-none absolute z-10 rounded-lg border border-white/10 bg-black/45 px-3 py-2 backdrop-blur-sm"
      style={{ left: "3.4%", top: "5.5%", ...style }}
    >
      <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">{title}</div>
      <div className="mt-1 space-y-0.5 font-mono text-[11px] leading-relaxed text-slate-100">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Legend + readouts
// ---------------------------------------------------------------------------

export interface GkLegendItem {
  color: string;
  label: string;
  shape?: "line" | "dot" | "square" | "bar" | "area";
  value?: string;
}

/** Interactive legend: clicking a series toggles it (data selection). */
export function GkLegend({
  items,
  hidden,
  onToggle,
  className,
}: {
  items: GkLegendItem[];
  /** indices currently hidden (dimmed) */
  hidden?: Set<number>;
  onToggle?: (i: number) => void;
  className?: string;
}) {
  const interactive = !!onToggle;
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {items.map((it, i) => {
        const off = hidden?.has(i);
        const swatch =
          it.shape === "square" || it.shape === "bar" ? (
            <span className="h-2.5 w-3.5 rounded-[3px]" style={{ background: it.color, opacity: off ? 0.25 : 1 }} />
          ) : it.shape === "dot" ? (
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: it.color, boxShadow: `0 0 6px ${it.color}66`, opacity: off ? 0.25 : 1 }} />
          ) : it.shape === "area" ? (
            <span className="h-2.5 w-4 rounded-[3px]" style={{ background: `color-mix(in srgb, ${it.color} 30%, transparent)`, borderTop: `2px solid ${it.color}`, opacity: off ? 0.25 : 1 }} />
          ) : (
            <span className="h-0.5 w-4 rounded-full" style={{ background: it.color, opacity: off ? 0.25 : 1 }} />
          );
        return interactive ? (
          <button
            key={it.label}
            type="button"
            aria-pressed={!off}
            onClick={() => onToggle?.(i)}
            className={cn(
              "inline-flex items-center gap-1.5 text-[11px] font-medium transition-opacity",
              off ? "text-ink-3 opacity-60 line-through decoration-ink-3/50" : "text-ink-2 hover:text-ink",
            )}
          >
            {swatch}
            {it.label}
            {it.value && <span className="font-mono tabular text-ink-3">{it.value}</span>}
          </button>
        ) : (
          <span key={it.label} className={cn("inline-flex items-center gap-1.5 text-[11px] font-medium", off ? "text-ink-3 opacity-60" : "text-ink-2")}>
            {swatch}
            {it.label}
            {it.value && <span className="font-mono tabular text-ink-3">{it.value}</span>}
          </span>
        );
      })}
    </div>
  );
}

/** Compact stat chips for the figure footer. */
export function GkReadouts({
  items,
  cols = 4,
}: {
  items: Array<{ label: string; value: string; tone?: "default" | "accent" | "good" | "warn" | "bad"; color?: string; mono?: boolean }>;
  cols?: 2 | 3 | 4 | 5 | 6;
}) {
  const colCls =
    cols === 2 ? "sm:grid-cols-2"
    : cols === 3 ? "sm:grid-cols-3"
    : cols === 5 ? "sm:grid-cols-5"
    : cols === 6 ? "sm:grid-cols-6"
    : "sm:grid-cols-4";
  return (
    <div className={cn("grid grid-cols-2 gap-2", colCls)}>
      {items.map((it) => (
        <div
          key={it.label}
          className={cn("rounded-lg border px-3 py-2", !it.tone && "border-border-subtle bg-surface-inset")}
          style={
            it.color
              ? {
                  borderColor: `color-mix(in srgb, ${it.color} 38%, transparent)`,
                  background: `color-mix(in srgb, ${it.color} 10%, transparent)`,
                }
              : it.tone === "accent"
                ? { borderColor: "color-mix(in srgb, var(--dv-viz-2) 40%, transparent)", background: "color-mix(in srgb, var(--dv-viz-2) 10%, transparent)" }
                : it.tone === "good"
                  ? { borderColor: "var(--dv-success-border)", background: "var(--dv-success-bg)" }
                  : it.tone === "warn"
                    ? { borderColor: "var(--dv-warning-border)", background: "var(--dv-warning-bg)" }
                    : it.tone === "bad"
                      ? { borderColor: "var(--dv-danger-border)", background: "var(--dv-danger-bg)" }
                      : undefined
          }
        >
          <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3">{it.label}</div>
          <div className="mt-0.5 font-mono text-[13px] tabular text-ink">{it.value}</div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mark primitives — animated drawing + glow
// ---------------------------------------------------------------------------

/** A stroke that draws itself in (pathLength-normalized CSS animation). */
export function AnimatedLine({
  d,
  color,
  width = 2,
  glow = true,
  delay = 0,
  draw = true,
  opacity = 1,
  dash,
  cap = "round",
}: {
  d: string;
  color: string;
  width?: number;
  glow?: boolean;
  delay?: number;
  draw?: boolean;
  opacity?: number;
  dash?: string;
  cap?: "round" | "butt";
}) {
  // Guard: a d string must start with a moveto. Call sites sometimes build
  // "x y L x y" (raw coords) or the first segment gets filtered out leaving
  // "L ..." — both are invalid path data the browser silently drops (the
  // line renders as nothing). Normalize once, here, for every consumer.
  const dd = /^\s*[Mm]/.test(d) ? d : d.replace(/^\s*(?:L )?/, "M ");
  return (
    <>
      {glow && <path d={dd} fill="none" stroke={color} strokeWidth={width * 3} strokeLinecap={cap} strokeLinejoin="round" opacity={0.14} />}
      <path
        d={dd}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap={cap}
        strokeLinejoin="round"
        opacity={opacity}
        pathLength={draw && !dash ? 1 : undefined}
        className={draw && !dash ? "gk-draw" : undefined}
        strokeDasharray={dash}
        style={draw && !dash ? { animationDelay: `${delay}s` } : undefined}
      />
    </>
  );
}

/** A softly glowing data point with staggered pop-in. */
export function GlowDot({
  cx,
  cy,
  r = 3.4,
  color,
  delay = 0,
  active,
  dim,
  onClick,
  onKeyDown,
  label,
  focusable,
}: {
  cx: number;
  cy: number;
  r?: number;
  color: string;
  delay?: number;
  active?: boolean;
  dim?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  label?: string;
  focusable?: boolean;
}) {
  const rr = active ? r * 1.5 : r;
  /* a11y (UX-06): aria-label needs a role that permits it — button when
     focusable, img (children presentational) for labelled static dots;
     bare aria-label on role=generic is an axe violation. */
  const dotRole = focusable ? "button" : label ? "img" : undefined;
  return (
    <g
      className={cn("gk-dot", onClick && "cursor-pointer")}
      style={{ animationDelay: `${delay}s`, opacity: dim ? 0.35 : 1 }}
      onClick={onClick}
      onKeyDown={onKeyDown}
      tabIndex={focusable ? 0 : undefined}
      role={dotRole}
      aria-label={label}
    >
      <circle cx={cx} cy={cy} r={rr * 3} fill={color} opacity={active ? 0.3 : 0.16} className="gk-halo" />
      <circle cx={cx} cy={cy} r={rr} fill={color} stroke="rgba(255,255,255,0.9)" strokeWidth={1} />
      {active && <circle cx={cx} cy={cy} r={rr + 4.5} fill="none" stroke={color} strokeWidth={1.2} opacity={0.7} />}
    </g>
  );
}

/** Vertical reference rule at a data x (crosshair spine). */
export function CrosshairX({ m, x, color = "#8189DF" }: { m: GkMap; x: number; color?: string }) {
  const pxv = m.toX(x);
  if (pxv < m.padL || pxv > m.W - m.padR) return null;
  return <line x1={pxv} y1={m.padT} x2={pxv} y2={m.H - m.padB} stroke={color} strokeWidth={1} strokeDasharray="3 4" opacity={0.55} />;
}

// ---------------------------------------------------------------------------
// Series helpers
// ---------------------------------------------------------------------------

export interface GkSeries {
  name: string;
  points: Array<{ x: number; y: number }>;
  color?: string;
  /** hide from the plot but keep in the legend */
  dashed?: boolean;
}

export function visibleSeries(series: GkSeries[], hidden: Set<number>): GkSeries[] {
  return series.filter((_, i) => !hidden.has(i));
}

export function seriesColor(mode: GkSurfaceMode, series: GkSeries[], i: number): string {
  return series[i]?.color ?? seriesFor(mode)[i % seriesFor(mode).length];
}

/** The nearest point of a series to data-x (hover snapping). */
export function nearestPoint(points: Array<{ x: number; y: number }>, x: number): { x: number; y: number } | null {
  if (points.length === 0) return null;
  let best = points[0];
  let bd = Infinity;
  for (const p of points) {
    const d = Math.abs(p.x - x);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
