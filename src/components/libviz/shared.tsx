"use client";

/**
 * libviz/shared.tsx — the Library Studio's shared presentation kit.
 *
 * Everything the four library sections (NumPy, pandas, plotting,
 * scikit-learn) have in common:
 *
 *   PyRunnerProvider   one shared Pyodide worker for the whole studio, so
 *                      forty demos never spin up forty Python engines
 *   CodePanel          syntax-highlighted Python beside every demo, with a
 *                      Run button that executes the REAL library code in
 *                      the browser (numpy / pandas / sklearn / matplotlib)
 *                      and shows its actual stdout and figures
 *   DemoFrame          the demo anatomy: stage (left) · parameters, code
 *                      and explanation (right)
 *   ArrayGrid          NumPy's "memory grid" renderer — 1-D strips,
 *                      2-D matrices with index rails, 3-D layer panels
 *   DataTable          pandas' worksheet renderer with row/cell states
 *   BeforeAfter        the before → after comparison layout
 *   controls           RangeCtl / SelectCtl / ChipsCtl / ToggleCtl
 *
 * Design: each library keeps its own accent (NumPy cyan, pandas moss,
 * plotting amber, scikit-learn rose) but every section uses this same
 * chassis, so the studio feels like one instrument, not four.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Play, RotateCcw, ChevronRight, Info } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { usePyodide, type RunResult } from "@/components/playground/usePyodide";
import { cn } from "@/lib/utils";
import type { NdArray } from "@/lib/libviz/npengine";
import { formatScalar, unravel } from "@/lib/libviz/npengine";
import { formatCell, nRows, type CellValue, type Frame } from "@/lib/libviz/pdengine";

// ---------------------------------------------------------------------------
// library identities
// ---------------------------------------------------------------------------

export type LibId = "numpy" | "pandas" | "plotting" | "sklearn";

export const LIB_TONE: Record<LibId, string> = {
  numpy: "var(--dv-viz-5)", // cyan
  pandas: "var(--dv-viz-6)", // moss
  plotting: "var(--dv-viz-11)", // amber
  sklearn: "var(--dv-viz-4)", // rose
};

export const LIB_PACKAGE: Record<LibId, string[]> = {
  numpy: ["numpy"],
  pandas: ["pandas"],
  plotting: ["matplotlib"],
  sklearn: ["scikit-learn"],
};

// ---------------------------------------------------------------------------
// shared Pyodide runner
// ---------------------------------------------------------------------------

const PyRunnerCtx = createContext<{
  run: (code: string, packages?: string[]) => Promise<RunResult>;
  running: boolean;
  loadingEngine: boolean;
  engineError: string | null;
} | null>(null);

export function PyRunnerProvider({ children }: { children: ReactNode }) {
  const py = usePyodide();
  const run = useCallback(
    async (code: string, packages: string[] = []) => py.run(code, { packages }),
    [py],
  );
  const value = useMemo(
    () => ({ run, running: py.running, loadingEngine: py.loadingEngine, engineError: py.engineError }),
    [run, py.running, py.loadingEngine, py.engineError],
  );
  return <PyRunnerCtx.Provider value={value}>{children}</PyRunnerCtx.Provider>;
}

export function usePyRunner() {
  const ctx = useContext(PyRunnerCtx);
  if (!ctx) throw new Error("usePyRunner requires <PyRunnerProvider>");
  return ctx;
}

// ---------------------------------------------------------------------------
// CodePanel — real Python execution beside every demo
// ---------------------------------------------------------------------------

export function CodePanel({
  code,
  packages = [],
  lib,
  caption,
  compact = false,
}: {
  code: string;
  packages?: string[];
  lib?: LibId;
  caption?: string;
  compact?: boolean;
}) {
  const { run, running, loadingEngine } = usePyRunner();
  const [result, setResult] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);

  const effectivePackages = packages.length ? packages : lib ? LIB_PACKAGE[lib] : [];

  const execute = async () => {
    setBusy(true);
    const r = await run(code, effectivePackages);
    setResult(r);
    setBusy(false);
  };

  const images = result?.images ?? [];

  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface-inset px-3 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-3">
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: lib ? LIB_TONE[lib] : "var(--dv-viz-1)" }} />
          python
        </span>
        <button
          type="button"
          onClick={execute}
          disabled={busy || running}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold text-white shadow-e1 transition-opacity",
            "disabled:opacity-50",
          )}
          style={{ background: lib ? LIB_TONE[lib] : "var(--dv-viz-1)" }}
        >
          <Play className="h-3 w-3" />
          {busy || running ? (loadingEngine ? "loading engine…" : "running…") : "run real Python"}
        </button>
      </div>
      <SyntaxHighlighter
        language="python"
        style={oneDark}
        // wrapLongLines: teaching code must be fully readable — never clipped —
        // at any viewport width (mobile included), so long lines wrap instead
        // of overflowing the panel's right edge.
        wrapLongLines
        customStyle={{
          margin: 0,
          fontSize: compact ? "11.5px" : "12.5px",
          lineHeight: 1.55,
          background: "var(--dv-editor-bg, #0C0E13)",
          padding: compact ? "10px 12px" : "12px 14px",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
        codeTagProps={{ className: "font-mono" }}
      >
        {code}
      </SyntaxHighlighter>
      {caption && (
        <p className="border-t border-editor-border/60 bg-surface px-3 py-2 text-[11.5px] leading-relaxed text-ink-3">{caption}</p>
      )}
      {result && (
        <div className="border-t border-border-subtle">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-3">
              {result.ok ? "output" : "error"}
            </span>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-ink-3 hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" /> clear
            </button>
          </div>
          {result.stdout && (
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words border-t border-border-subtle bg-editor-bg/95 px-3 py-2 font-mono text-[11.5px] leading-relaxed text-editor-ink">
              {result.stdout}
            </pre>
          )}
          {result.error && (
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words border-t border-border-subtle bg-editor-bg/95 px-3 py-2 font-mono text-[11.5px] leading-relaxed text-editor-err">
              {result.error}
            </pre>
          )}
          {images.length > 0 && (
            <div className="space-y-2 border-t border-border-subtle bg-surface-inset p-2">
              {images.map((img, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={`data:image/png;base64,${img}`}
                  alt={`matplotlib figure ${i + 1} rendered by the run`}
                  className="w-full rounded-lg border border-border-subtle bg-white"
                />
              ))}
            </div>
          )}
          {!result.stdout && !result.error && images.length === 0 && (
            <p className="border-t border-border-subtle px-3 py-2 text-[11.5px] text-ink-3">
              (the run produced no printed output)
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DemoFrame — the demo anatomy
// ---------------------------------------------------------------------------

export function DemoFrame({
  lib,
  eyebrow,
  title,
  subtitle,
  viz,
  controls,
  code,
  packages,
  codeCaption,
  explanation,
  footer,
  stageClassName,
}: {
  lib: LibId;
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** the interactive stage — left column */
  viz: ReactNode;
  /** parameter cluster, rendered in a titled panel above the code */
  controls?: ReactNode;
  code?: string;
  packages?: string[];
  codeCaption?: string;
  /** "what you are looking at" prose, rendered below the code */
  explanation?: ReactNode;
  footer?: ReactNode;
  stageClassName?: string;
}) {
  const tone = LIB_TONE[lib];
  return (
    <section className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-e3">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border-subtle px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: tone, boxShadow: `0 0 10px ${tone}` }}
              aria-hidden
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: tone }}>
              {eyebrow}
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold leading-snug text-ink">{title}</h3>
          {subtitle && <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-ink-2">{subtitle}</p>}
        </div>
      </header>
      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* stage */}
        <div className={cn("min-w-0", stageClassName)}>{viz}</div>
        {/* instruments */}
        <div className="flex min-w-0 flex-col gap-4">
          {controls && (
            <div className="rounded-xl border border-border-subtle bg-surface-inset p-3.5">
              <p className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">parameters</p>
              <div className="space-y-3.5">{controls}</div>
            </div>
          )}
          {code && <CodePanel code={code} lib={lib} packages={packages} caption={codeCaption} compact />}
          {explanation && (
            <div className="rounded-xl border border-border-subtle bg-surface-inset p-3.5">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
                <Info className="h-3 w-3" /> what you are seeing
              </p>
              <div className="space-y-2 text-[12.5px] leading-relaxed text-ink-2">{explanation}</div>
            </div>
          )}
          {footer}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// controls
// ---------------------------------------------------------------------------

export function RangeCtl({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[12px] font-semibold text-ink-2">{label}</span>
        <span className="font-mono text-[12px] font-semibold tabular-nums text-ink">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-raised accent-viz-1"
        aria-label={label}
      />
      {hint && <span className="mt-1 block text-[11px] leading-snug text-ink-3">{hint}</span>}
    </label>
  );
}

export function SelectCtl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-ink-2">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-[12px] text-ink focus:border-viz-1/60 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ChipsCtl<T extends string | number>({
  label,
  value,
  options,
  onChange,
  mono = true,
}: {
  label?: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  mono?: boolean;
}) {
  return (
    <div>
      {label && <span className="mb-1.5 block text-[12px] font-semibold text-ink-2">{label}</span>}
      <div className="flex flex-wrap gap-1" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
              mono && "font-mono",
              o.value === value
                ? "border-viz-1/60 bg-viz-1/15 text-ink"
                : "border-border-subtle bg-surface text-ink-3 hover:border-viz-1/40 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ToggleCtl({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3">
      <span>
        <span className="block text-[12px] font-semibold text-ink-2">{label}</span>
        {hint && <span className="mt-0.5 block text-[11px] leading-snug text-ink-3">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors",
          value ? "border-viz-1/60 bg-viz-1/40" : "border-border-subtle bg-surface-raised",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-3.5 w-3.5 rounded-full bg-surface shadow-e1 transition-all",
            value ? "left-[18px]" : "left-0.5",
          )}
        />
      </button>
    </label>
  );
}

/** Small readout chips under a stage. */
export function StatChips({ items, tone }: { items: Array<{ label: string; value: string }>; tone?: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span
          key={it.label}
          className="inline-flex items-baseline gap-1.5 rounded-lg border border-border-subtle bg-surface-inset px-2.5 py-1"
        >
          <span className="text-[10.5px] font-medium uppercase tracking-wide text-ink-3">{it.label}</span>
          <span className="font-mono text-[12px] font-semibold tabular-nums" style={tone ? { color: tone } : undefined}>
            {it.value}
          </span>
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ArrayGrid — the NumPy "memory grid"
// ---------------------------------------------------------------------------

export interface CellVisual {
  /** group colour 0-7 (viz-1 … viz-8 utilities) */
  tone?: number;
  selected?: boolean;
  dimmed?: boolean;
  ring?: boolean;
  /** tiny corner badge (e.g. the original flat index) */
  badge?: string;
}

const TONE_CLASS = [
  "bg-viz-1/15 border-viz-1/50 text-ink",
  "bg-viz-2/15 border-viz-2/50 text-ink",
  "bg-viz-4/15 border-viz-4/50 text-ink",
  "bg-viz-9/15 border-viz-9/50 text-ink",
  "bg-viz-6/15 border-viz-6/50 text-ink",
  "bg-viz-7/15 border-viz-7/50 text-ink",
  "bg-viz-8/15 border-viz-8/50 text-ink",
  "bg-viz-3/15 border-viz-3/50 text-ink",
];

export function ArrayGrid({
  arr,
  cellState,
  onCell,
  showFlat = false,
  showRails = true,
  layerLabel,
  format = formatScalar,
  cellPx = 40,
  ariaLabel = "array",
}: {
  arr: NdArray;
  /** visual state per flat index */
  cellState?: (flat: number, indices: number[]) => CellVisual | undefined;
  onCell?: (flat: number, indices: number[]) => void;
  /** corner badge with the flat (row-major) position */
  showFlat?: boolean;
  /** row / column index rails for 2-D, index rail for 1-D */
  showRails?: boolean;
  /** label per layer of a 3-D array, e.g. a[1] */
  layerLabel?: (layer: number) => string;
  format?: (v: number) => string;
  cellPx?: number;
  ariaLabel?: string;
}) {
  const dims = arr.shape.length;

  const Cell = ({ flat, indices }: { flat: number; indices: number[] }) => {
    const st = cellState?.(flat, indices);
    const tone = st?.tone ?? -1;
    return (
      <button
        type="button"
        onClick={onCell ? () => onCell(flat, indices) : undefined}
        title={`a[${indices.join(", ")}] = ${format(arr.data[flat])} · flat ${flat}`}
        className={cn(
          "relative flex items-center justify-center border font-mono tabular-nums transition-all duration-200",
          tone >= 0 ? TONE_CLASS[tone % TONE_CLASS.length] : "border-border-subtle bg-surface-inset text-ink",
          st?.selected && "ring-2 ring-viz-1 ring-offset-1 ring-offset-surface",
          st?.ring && "outline outline-2 outline-dashed outline-viz-1/70",
          st?.dimmed && "opacity-35",
          onCell && "cursor-pointer hover:border-viz-1/70 hover:bg-viz-1/10",
        )}
        style={{ width: cellPx, height: cellPx }}
        aria-label={`element ${indices.join(", ")} value ${arr.data[flat]}`}
      >
        {format(arr.data[flat])}
        {(showFlat || st?.badge) && (
          <span className="absolute left-0.5 top-0 font-mono text-[8px] leading-none text-ink-3/80">
            {st?.badge ?? flat}
          </span>
        )}
      </button>
    );
  };

  const grid1d = (
    <div role="grid" aria-label={ariaLabel} className="inline-block">
      {showRails && (
        <div className="mb-1 flex">
          {arr.shape[0] > 0 &&
            Array.from({ length: arr.shape[0] }, (_, j) => (
              <span key={j} className="text-center font-mono text-[9px] text-ink-3" style={{ width: cellPx }}>
                {j}
              </span>
            ))}
        </div>
      )}
      <div className="flex">
        {arr.data.map((_, flat) => (
          <Cell key={flat} flat={flat} indices={[flat]} />
        ))}
      </div>
    </div>
  );

  if (dims === 1) return grid1d;

  const grid2d = (
    <div role="grid" aria-label={ariaLabel} className="inline-block">
      {showRails && (
        <div className="mb-1 flex pl-7">
          {Array.from({ length: arr.shape[1] }, (_, j) => (
            <span key={j} className="text-center font-mono text-[9px] text-ink-3" style={{ width: cellPx }}>
              {j}
            </span>
          ))}
        </div>
      )}
      <div>
        {Array.from({ length: arr.shape[0] }, (_, i) => (
          <div key={i} className="flex items-center">
            {showRails && (
              <span className="w-7 pr-1 text-right font-mono text-[9px] text-ink-3" aria-hidden>
                {i}
              </span>
            )}
            {Array.from({ length: arr.shape[1] }, (_, j) => (
              <Cell key={`${i}-${j}`} flat={i * arr.shape[1] + j} indices={[i, j]} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  if (dims === 2) return grid2d;

  // 3-D: one labelled panel per a[l] slice
  const layers = arr.shape[0];
  const rows = arr.shape[1];
  const cols = arr.shape[2];
  const layerSize = rows * cols;
  return (
    <div className="flex flex-wrap items-start gap-4" role="grid" aria-label={ariaLabel}>
      {Array.from({ length: layers }, (_, l) => (
        <div key={l} className="rounded-lg border border-border-subtle bg-surface-inset/60 p-2">
          <p className="mb-1.5 font-mono text-[10.5px] font-semibold text-ink-2">{layerLabel ? layerLabel(l) : `a[${l}]`}</p>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="flex">
              {Array.from({ length: cols }, (_, j) => {
                const flat = l * layerSize + i * cols + j;
                return <Cell key={flat} flat={flat} indices={[l, i, j]} />;
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DataTable — the pandas worksheet
// ---------------------------------------------------------------------------

export interface TableStyler {
  /** row tone groups (0-7) */
  rowTone?: (r: number) => number | undefined;
  rowState?: (r: number) => "kept" | "dropped" | "dup" | "new" | undefined;
  cellState?: (r: number, col: string) => "nan" | "changed" | "key" | "selected" | "grouped" | undefined;
  colTone?: (col: string) => number | undefined;
}

export function DataTable({
  frame,
  styler,
  maxRows = 12,
  caption,
  dense = false,
  ariaLabel = "data table",
}: {
  frame: Frame;
  styler?: TableStyler;
  maxRows?: number;
  caption?: string;
  dense?: boolean;
  ariaLabel?: string;
}) {
  const total = nRows(frame);
  const shown = Math.min(total, maxRows);
  const cellCls = (r: number, col: string): string => {
    const s = styler?.cellState?.(r, col);
    switch (s) {
      case "nan":
        return "bg-viz-4/15 text-viz-4 font-semibold italic";
      case "changed":
        return "bg-viz-11/20 text-ink";
      case "key":
        return "font-bold text-ink";
      case "selected":
        return "bg-viz-1/15 text-ink";
      case "grouped":
        return "bg-viz-9/10";
      default:
        return "text-ink-2";
    }
  };
  const rowCls = (r: number): string => {
    const state = styler?.rowState?.(r);
    const tone = styler?.rowTone?.(r);
    const cls: string[] = [];
    if (tone !== undefined && state !== "dropped") cls.push(TONE_CLASS[tone % TONE_CLASS.length]);
    if (state === "dropped") cls.push("opacity-40 line-through");
    if (state === "new") cls.push("border-l-2 border-l-viz-9");
    if (state === "dup") cls.push("opacity-60 italic");
    return cn(cls);
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border-subtle">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[12px]" aria-label={ariaLabel}>
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border-b border-r border-border-subtle bg-surface-inset px-2.5 py-1.5 text-left text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                {frame.indexName ?? "index"}
              </th>
              {frame.columns.map((c) => {
                const tone = styler?.colTone?.(c.name);
                return (
                  <th
                    key={c.name}
                    className={cn(
                      "whitespace-nowrap border-b border-border-subtle bg-surface-inset px-2.5 py-1.5 text-left font-semibold",
                      tone !== undefined ? TONE_CLASS[tone % TONE_CLASS.length] : "text-ink",
                    )}
                  >
                    {c.name}
                    <span className="ml-1.5 text-[9px] font-normal text-ink-3">{c.dtype}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: shown }, (_, r) => (
              <tr key={r} className={cn("border-b border-border-subtle/60 last:border-0", rowCls(r))}>
                <td
                  className={cn(
                    "sticky left-0 z-10 border-r border-border-subtle bg-surface-inset px-2.5 text-[11px] text-ink-3",
                    dense ? "py-0.5" : "py-1",
                  )}
                >
                  {frame.index[r]}
                </td>
                {frame.columns.map((c) => (
                  <td
                    key={c.name}
                    className={cn(
                      "whitespace-nowrap px-2.5 tabular-nums",
                      dense ? "py-0.5" : "py-1",
                      cellCls(r, c.name),
                      c.values[r] === null && "italic",
                    )}
                  >
                    {formatCell(c.values[r] as CellValue)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border-subtle bg-surface-inset px-3 py-1.5">
        <span className="font-mono text-[10px] text-ink-3">
          {total} rows × {frame.columns.length} columns
          {total > shown && ` · first ${shown} shown`}
        </span>
        {caption && <span className="truncate text-[10.5px] text-ink-3">{caption}</span>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// BeforeAfter
// ---------------------------------------------------------------------------

export function BeforeAfter({
  before,
  after,
  beforeLabel = "before",
  afterLabel = "after",
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div className="min-w-0 space-y-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">{beforeLabel}</p>
        {before}
      </div>
      <div className="flex items-center justify-center py-6 sm:py-14" aria-hidden>
        <ChevronRight className="h-5 w-5 text-ink-3" />
      </div>
      <div className="min-w-0 space-y-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-viz-1">{afterLabel}</p>
        {after}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// stage wrapper — a soft drafting surface for the demo stages
// ---------------------------------------------------------------------------

export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border-subtle bg-surface-inset/60 p-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Console-style output block (np/pd reprs). */
export function ConsoleOut({ text, label = "result" }: { text: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <p className="border-b border-border-subtle bg-surface-inset px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink-3">
        {label}
      </p>
      <pre className="overflow-x-auto whitespace-pre bg-editor-bg/95 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-editor-ink">
        {text}
      </pre>
    </div>
  );
}

/** Multi-label for flat → index readouts. */
export const cellIndices = (flat: number, shape: number[]): string =>
  `(${unravel(flat, shape).join(", ")})`;
