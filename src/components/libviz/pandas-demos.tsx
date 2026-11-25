"use client";

/**
 * libviz/pandas-demos.tsx — fourteen interactive pandas visualisers.
 *
 * Every table, mask, merge ledger and aggregated number on screen is
 * computed by src/lib/libviz/pdengine.ts from the live parameters; the
 * Python panels re-run the identical operation in real pandas (Pyodide)
 * so students can connect code to result and cross-check the two engines.
 *
 * All demos share one canonical ten-row sales table (SALES_ROWS, with a
 * duplicate row, a NaN in units and two NaNs in returned), two small
 * side tables for merge/join, one wide region×metric table for
 * reshaping, and one deliberately dirty table for the cleaning pipeline.
 */

import { useState, type ReactNode } from "react";
import {
  AGG_LABEL,
  aggregateGroups,
  aggregateValues,
  applyMask,
  CLEAN_STEP_META,
  cleanStep,
  colNames,
  colOf,
  combineMasks,
  duplicatedMask,
  dropDuplicates,
  dropna,
  fillna,
  filterNumeric,
  formatCell,
  frameOf,
  frameToRepr,
  groupBy,
  ilocRows,
  inferDtype,
  locRows,
  meanSteps,
  meltFrame,
  mergeFrames,
  missingReport,
  nRows,
  pivotTable,
  selectCols,
  sortFrame,
  takeRows,
  transposeFrame,
  valueCounts,
  type AggFn,
  type CellValue,
  type CleanStepKind,
  type FilterCmp,
  type Frame,
  type MergeHow,
} from "@/lib/libviz/pdengine";
import {
  BeforeAfter,
  ChipsCtl,
  ConsoleOut,
  DataTable,
  DemoFrame,
  RangeCtl,
  SelectCtl,
  Stage,
  StatChips,
  ToggleCtl,
} from "./shared";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// the canonical dataset + shared helpers
// ---------------------------------------------------------------------------

const SALES_ROWS: Array<Record<string, CellValue>> = [
  { region: "east", rep: "Asha", units: 120, price: 10.0, returned: 2 },
  { region: "west", rep: "Ben", units: 90, price: 12.5, returned: 1 },
  { region: "east", rep: "Cho", units: 140, price: 10.0, returned: 4 },
  { region: "north", rep: "Dee", units: 60, price: 15.0, returned: null },
  { region: "west", rep: "Eli", units: null, price: 12.5, returned: 1 },
  { region: "south", rep: "Fay", units: 200, price: 9.0, returned: 5 },
  { region: "east", rep: "Gus", units: 55, price: 10.0, returned: null },
  { region: "north", rep: "Hana", units: 175, price: 15.0, returned: 3 },
  { region: "south", rep: "Ivan", units: 130, price: 9.0, returned: 2 },
  { region: "east", rep: "Juno", units: 120, price: 10.0, returned: 2 }, // exact duplicate of row 0
];

/** built once; every engine function returns fresh frames and never mutates it */
const SALES: Frame = frameOf(SALES_ROWS);

/** pandas moss accent (matches DemoFrame's lib="pandas") */
const TONE = "var(--dv-viz-6)";

const TONE_CLASS = [
  "border-viz-1/50 bg-viz-1/10",
  "border-viz-2/50 bg-viz-2/10",
  "border-viz-4/50 bg-viz-4/10",
  "border-viz-9/50 bg-viz-9/10",
  "border-viz-6/50 bg-viz-6/10",
  "border-viz-7/50 bg-viz-7/10",
  "border-viz-8/50 bg-viz-8/10",
  "border-viz-3/50 bg-viz-3/10",
];

/** emit a cell as a python literal (None for missing, "x.0" for whole floats) */
const pyVal = (v: CellValue, floatCol = false): string =>
  v === null
    ? "None"
    : typeof v === "number"
      ? floatCol && Number.isInteger(v)
        ? `${v}.0`
        : String(v)
      : JSON.stringify(v);

/** runnable pd.DataFrame({...}) constructor for the CURRENT frame state */
const pyDf = (f: Frame, name = "df", maxRows = 10): string => {
  const n = Math.min(nRows(f), maxRows);
  const cols = f.columns
    .map((c) => `    "${c.name}": [${c.values.slice(0, n).map((v) => pyVal(v, c.dtype === "float64")).join(", ")}]`)
    .join(",\n");
  const index =
    f.indexName !== null
      ? `, index=[${f.index.slice(0, n).map((i) => JSON.stringify(i)).join(", ")}]`
      : "";
  return `${name} = pd.DataFrame({\n${cols}\n}${index})`;
};

/** small uppercase section label used inside stages */
function Label({ children }: { children: ReactNode }) {
  return <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">{children}</p>;
}

/** moss callout box for the one fact a demo must land */
function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-viz-6/40 bg-viz-6/10 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink">
      {children}
    </div>
  );
}

/** a pandas Series rendered as the classic two-row strip: labels above, values below */
function SeriesStrip({
  index,
  values,
  label,
  dtype,
  onPick,
  picked,
  toneOf,
  ariaLabel,
}: {
  index: (number | string)[];
  values: CellValue[];
  label: string;
  dtype?: string;
  onPick?: (i: number) => void;
  picked?: number | null;
  toneOf?: (i: number) => number | undefined;
  ariaLabel?: string;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border-subtle">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[12px]" aria-label={ariaLabel ?? label}>
          <tbody>
            <tr>
              <td className="whitespace-nowrap border-r border-border-subtle bg-surface-inset px-2.5 py-1 text-[10.5px] text-ink-3">
                {label}
              </td>
              {index.map((lab, i) => (
                <td key={i} className="whitespace-nowrap px-2.5 py-1 text-center text-[10.5px] tabular-nums text-ink-3">
                  {String(lab)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="whitespace-nowrap border-r border-t border-border-subtle bg-surface-inset px-2.5 py-1 text-[10.5px] text-ink-3">
                {dtype ?? ""}
              </td>
              {values.map((v, i) => {
                const tone = toneOf?.(i);
                return (
                  <td key={i} className="border-t border-border-subtle p-0.5">
                    <button
                      type="button"
                      onClick={onPick ? () => onPick(i) : undefined}
                      className={cn(
                        "w-full whitespace-nowrap rounded-md px-2 py-1 text-center tabular-nums transition-colors",
                        picked === i
                          ? "bg-viz-1/15 font-semibold text-ink"
                          : tone !== undefined
                            ? TONE_CLASS[tone % TONE_CLASS.length]
                            : v === null
                              ? "italic text-ink-3"
                              : "text-ink-2",
                        onPick && picked !== i && "hover:bg-viz-1/10",
                      )}
                      aria-label={`${label} position ${i} value ${formatCell(v)}`}
                    >
                      {formatCell(v)}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** a boolean mask rendered as a labelled strip of True/False chips */
function MaskStrip({ mask, expr, ariaLabel }: { mask: boolean[]; expr: string; ariaLabel?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface-inset px-3 py-1.5">
        <span className="font-mono text-[11px] font-semibold text-ink-2">{expr}</span>
        <span className="font-mono text-[10px] tabular-nums text-ink-3">
          {mask.filter(Boolean).length}/{mask.length} True
        </span>
      </div>
      <div className="flex flex-wrap gap-1 p-2" role="group" aria-label={ariaLabel ?? "boolean mask"}>
        {mask.map((m, i) => (
          <span
            key={i}
            className={cn(
              "rounded-md border px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
              m ? "border-viz-6/50 bg-viz-6/15 text-ink" : "border-border-subtle bg-surface text-ink-3",
            )}
          >
            <span className="text-ink-3">{i}</span> {m ? "True" : "False"}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1 · DataFrame anatomy
// ---------------------------------------------------------------------------

export function DataFrameAnatomyDemo() {
  const [showIndex, setShowIndex] = useState(true);
  const [showEngine, setShowEngine] = useState(false);
  const [pickCol, setPickCol] = useState("units");
  const [pickRow, setPickRow] = useState(2);

  const col = colOf(SALES, pickCol)!;
  const pickedValue = col.values[pickRow];
  const report = missingReport(SALES);
  const dtypesText = SALES.columns.map((c) => `${c.name.padEnd(10)}${c.dtype}`).join("\n");

  const code = `import pandas as pd

${pyDf(SALES)}
print(df.shape)                 # (${nRows(SALES)}, ${SALES.columns.length})
print(df.dtypes)
print(df.loc[${pickRow}, "${pickCol}"])   # one scalar: row label + column name`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · DataFrame anatomy"
      title="A DataFrame is labelled rows × typed columns"
      subtitle="Two axes, one dtype per column, and an index rail that belongs to the rows. Spotlight a column and inspect any cell — every number below comes from the engine."
      controls={
        <>
          <ToggleCtl
            label="highlight the index rail"
            value={showIndex}
            onChange={setShowIndex}
            hint="Row labels are their own axis — data never lives there."
          />
          <ToggleCtl
            label="engine console (head + dtypes)"
            value={showEngine}
            onChange={setShowEngine}
            hint="The engine's own df.head() and df.dtypes, beside the real pandas output."
          />
          <SelectCtl
            label="column to spotlight"
            value={pickCol}
            options={colNames(SALES).map((n) => ({ value: n, label: n }))}
            onChange={setPickCol}
          />
          <RangeCtl label="inspect row" value={pickRow} min={0} max={nRows(SALES) - 1} onChange={setPickRow} />
        </>
      }
      viz={
        <Stage>
          <div className="flex items-stretch gap-1.5">
            {showIndex && (
              <div
                className="flex flex-col items-center justify-center gap-2 rounded-lg border border-viz-6/40 bg-viz-6/10 px-1.5 py-3"
                aria-hidden
              >
                <span
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-2"
                  style={{ writingMode: "vertical-rl" }}
                >
                  index · row labels
                </span>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <DataTable
                frame={SALES}
                maxRows={10}
                ariaLabel="canonical sales table"
                caption="the canonical sales table — reused by every demo below"
                styler={{
                  colTone: (c) => (c === pickCol ? 4 : undefined),
                  cellState: (r, c) =>
                    r === pickRow && c === pickCol ? "selected" : c === pickCol ? "grouped" : undefined,
                }}
              />
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-viz-6/40 bg-viz-6/10 px-3 py-2 font-mono text-[12px] text-ink">
            df.loc[{pickRow}, "{pickCol}"] = {formatCell(pickedValue)} · dtype {col.dtype}
          </div>
          {showEngine && (
            <div className="mt-3">
              <ConsoleOut label="engine view — df.head() · df.dtypes" text={`${frameToRepr(SALES, 5)}\n\ndf.dtypes\n${dtypesText}`} />
            </div>
          )}
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "shape", value: `(${nRows(SALES)}, ${SALES.columns.length})` },
                { label: "columns", value: String(SALES.columns.length) },
                { label: "index", value: `${SALES.index[0]} … ${SALES.index[nRows(SALES) - 1]}` },
                { label: "NaN cells", value: String(report.total) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="Real pandas reports units and returned as float64 — NaN is a float, so any integer column containing NaN widens. The engine labels the non-null values int64; both panels agree on the values themselves."
      explanation={
        <>
          <p>
            A DataFrame has two label axes: the <strong>index</strong> running down the left (here a RangeIndex 0…9) and
            the <strong>columns</strong> running across the top. One cell is addressed by a pair —{" "}
            <span className="font-mono">df.loc[{pickRow}, &quot;{pickCol}&quot;]</span> is currently{" "}
            <span className="font-mono">{formatCell(pickedValue)}</span>.
          </p>
          <p>
            Unlike a NumPy array (one dtype for everything), each <strong>column</strong> carries its own dtype —{" "}
            <span className="font-mono">region</span> is <span className="font-mono">object</span> (text),{" "}
            <span className="font-mono">price</span> is <span className="font-mono">float64</span>. This table also
            carries {report.total} missing cells (units: 1, returned: 2), which the missing-values demo will attack.
          </p>
          <p>
            <span className="font-mono">df.shape</span> is <span className="font-mono">({nRows(SALES)}, {SALES.columns.length})</span> —
            rows first, columns second, exactly the order NumPy would print a shape.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 2 · Series
// ---------------------------------------------------------------------------

type SeriesOp = "mul" | "add" | "gt";

export function SeriesDemo() {
  const [colName, setColName] = useState("units");
  const [op, setOp] = useState<SeriesOp>("mul");
  const [threshold, setThreshold] = useState(100);
  const [picked, setPicked] = useState<number | null>(null);

  const col = colOf(SALES, colName)!;
  const price = colOf(SALES, "price")!.values;
  const values = col.values;

  const numericResult: CellValue[] =
    op === "mul"
      ? values.map((v, i) => (v === null || price[i] === null ? null : (v as number) * (price[i] as number)))
      : values.map((v) => (v === null ? null : (v as number) + 10));
  const result: CellValue[] =
    op === "gt" ? filterNumeric(SALES, colName, ">", threshold).mask.map((m) => (m ? "True" : "False")) : numericResult;
  const resultDtype = op === "gt" ? "bool" : inferDtype(numericResult);

  const expr =
    op === "mul" ? `s * df["price"]` : op === "add" ? "s + 10" : `s > ${threshold}`;
  const pyExpr =
    op === "mul"
      ? `s * df["price"]   # element-wise, aligned by the shared index`
      : op === "add"
        ? `s + 10   # a scalar, broadcast to every element`
        : `s > ${threshold}   # a boolean Series — a mask`;

  const nanCount = result.filter((v) => v === null).length;
  const trueCount = result.filter((v) => v === "True").length;

  const code = `import pandas as pd

${pyDf(SALES)}
s = df["${colName}"]        # one column + its index = a Series
print(s)
t = ${pyExpr}
print(t)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · Series"
      title="A Series is one column with its own index"
      subtitle="Pull a column out, then operate on it whole — no Python loop. Three shapes of vectorised work: Series × Series, Series + scalar, and a comparison that makes a mask."
      controls={
        <>
          <SelectCtl
            label="column to extract"
            value={colName}
            options={["units", "price", "returned"].map((n) => ({ value: n, label: `df["${n}"]` }))}
            onChange={setColName}
          />
          <ChipsCtl
            label="vectorised operation"
            value={op}
            options={[
              { value: "mul" as const, label: 's * df["price"]' },
              { value: "add" as const, label: "s + 10" },
              { value: "gt" as const, label: "s > N" },
            ]}
            onChange={setOp}
          />
          {op === "gt" && (
            <RangeCtl label="threshold N" value={threshold} min={50} max={200} step={5} onChange={setThreshold} />
          )}
        </>
      }
      viz={
        <Stage>
          <Label>s — the extracted column</Label>
          <SeriesStrip
            index={SALES.index}
            values={values}
            label={`df["${colName}"]`}
            dtype={col.dtype}
            onPick={setPicked}
            picked={picked}
            ariaLabel="source series"
          />
          <p className="my-2 font-mono text-[11.5px] text-ink-3">t = {expr} — computed for every position at once</p>
          <SeriesStrip
            index={SALES.index}
            values={result}
            label={`t = ${expr}`}
            dtype={resultDtype}
            onPick={setPicked}
            picked={picked}
            toneOf={op === "gt" ? (i) => (result[i] === "True" ? 4 : undefined) : undefined}
            ariaLabel="result series"
          />
          {picked !== null && (
            <div className="mt-3 rounded-lg border border-viz-6/40 bg-viz-6/10 px-3 py-2 font-mono text-[12px] text-ink">
              s[{picked}] = {formatCell(values[picked])} → t[{picked}] = {formatCell(result[picked])}
              {op === "gt"
                ? values[picked] === null
                  ? " — comparisons with NaN are False"
                  : ""
                : values[picked] === null
                  ? " — NaN propagates through arithmetic"
                  : ""}
            </div>
          )}
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "length", value: String(result.length) },
                { label: "dtype", value: resultDtype },
                ...(op === "gt"
                  ? [{ label: "True", value: String(trueCount) }]
                  : [{ label: "NaN", value: String(nanCount) }]),
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            A <strong>Series</strong> is a one-dimensional labelled array — values plus an index. A DataFrame is really a
            dict of Series that share one index, so <span className="font-mono">df[&quot;{colName}&quot;]</span> hands
            you the column together with its labels 0…9.
          </p>
          <p>
            Operations run <strong>element-wise over the whole Series</strong> — compiled loops, not Python for-loops.{" "}
            <span className="font-mono">s * df[&quot;price&quot;]</span> pairs position 0 with position 0 and so on
            (pandas aligns by <em>label</em>, which is the same thing here because both Series share the index). Watch
            position 4: Eli has no units, so NaN goes in and NaN comes out.
          </p>
          <p>
            Comparisons produce a <strong>boolean Series</strong> — exactly the mask that{" "}
            <span className="font-mono">df[mask]</span> consumes in the filtering demo. NaN comparisons are always False,
            so missing rows can never sneak through a filter.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 3 · row & column selection — loc vs iloc
// ---------------------------------------------------------------------------

type SelMode = "col" | "cols" | "loc" | "iloc";

const ALL_COLS = colNames(SALES);
const COL_PRESETS: Array<{ value: string; label: string; cols: string[] }> = [
  { value: "all", label: "all columns", cols: ALL_COLS },
  { value: "ru", label: '["region","units"]', cols: ["region", "units"] },
  { value: "rp", label: '["rep","price"]', cols: ["rep", "price"] },
];

export function RowColumnSelectionDemo() {
  const [mode, setMode] = useState<SelMode>("loc");
  const [oneCol, setOneCol] = useState("units");
  const [colA, setColA] = useState("region");
  const [colB, setColB] = useState("units");
  const [preset, setPreset] = useState("all");
  const [start, setStart] = useState(2);
  const [stop, setStop] = useState(5);

  const cols = COL_PRESETS.find((p) => p.value === preset)!.cols;
  const locTrace = locRows(SALES, start, stop, `df.loc[${start}:${stop}]`);
  const ilocTrace = ilocRows(SALES, { start, stop }, `df.iloc[${start}:${stop}]`);
  const keptLoc = new Set(locTrace.kept);
  const keptIloc = new Set(ilocTrace.kept);
  const locResult = preset === "all" ? locTrace.result : selectCols(locTrace.result, cols);
  const ilocResult = preset === "all" ? ilocTrace.result : selectCols(ilocTrace.result, cols);
  const colResult = selectCols(SALES, [oneCol]);
  const twoResult = selectCols(SALES, [colA, colB]);
  const colsPy = preset === "all" ? "" : `, ${JSON.stringify(cols)}`;

  const code =
    mode === "col"
      ? `import pandas as pd

${pyDf(SALES)}
s = df["${oneCol}"]        # one name → a Series (one column + the index)
print(s)`
      : mode === "cols"
        ? `import pandas as pd

${pyDf(SALES)}
two = df[${JSON.stringify([colA, colB])}]   # a LIST of names → a new DataFrame
print(two)`
        : `import pandas as pd

${pyDf(SALES)}
print(df.loc[${start}:${stop}${colsPy}])   # ${nRows(locResult)} rows — stop label ${stop} INCLUDED
print(df.iloc[${start}:${stop}${colsPy}])  # ${nRows(ilocResult)} rows — stop position ${stop} EXCLUDED`;

  const explanation =
    mode === "col" ? (
      <>
        <p>
          <span className="font-mono">df[&quot;{oneCol}&quot;]</span> with a <em>single string</em> returns a{" "}
          <strong>Series</strong> — the column plus its index (rendered here as a one-column frame).
        </p>
        <p>
          The <span className="font-mono">[]</span> operator is context-dependent: a string means a column, a list of
          strings means several columns, and a slice like <span className="font-mono">df[2:5]</span> means row
          <em>positions</em>. That ambiguity is exactly why the explicit <span className="font-mono">.loc</span> and{" "}
          <span className="font-mono">.iloc</span> accessors exist.
        </p>
      </>
    ) : mode === "cols" ? (
      <>
        <p>
          Pass a <strong>list</strong> of names and you get a new <strong>DataFrame</strong> — here{" "}
          <span className="font-mono">{nRows(twoResult)} rows × {twoResult.columns.length} columns</span> in the order
          you listed: <span className="font-mono">{colA}</span> first, then <span className="font-mono">{colB}</span>.
        </p>
        <p>
          The list is a copy recipe: the original <span className="font-mono">df</span> is untouched, and repeating a
          name would repeat the column. Selection order is output order — handy for re-arranging columns before a join.
        </p>
      </>
    ) : (
      <>
        <p>
          <strong>loc speaks labels, iloc speaks positions.</strong> With the default RangeIndex the two coincide except
          for one rule: <span className="font-mono">loc[{start}:{stop}]</span> includes the stop <em>label</em>, while{" "}
          <span className="font-mono">iloc[{start}:{stop}]</span> excludes the stop <em>position</em> — Python slice
          convention.
        </p>
        <p>
          Same numbers, different endpoints: <span className="font-mono">loc</span> keeps rows {start}…{stop} (
          {nRows(locResult)} rows), <span className="font-mono">iloc</span> keeps rows {start}…{stop - 1} (
          {nRows(ilocResult)} rows). Row {stop} — rose in the source table — is the entire difference.
        </p>
        <p>
          A label slice is inclusive because both endpoints are <em>names</em>: &ldquo;from row 2 to row 5&rdquo; means
          row 5 too. On a frame whose index is months or strings, <span className="font-mono">loc</span> still uses
          labels while <span className="font-mono">iloc</span> keeps counting from 0 — then they diverge far more than
          one row.
        </p>
      </>
    );

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · selection"
      title="loc vs iloc — the endpoint difference"
      subtitle="Select columns, lists of columns, or row slices. The loc/iloc view puts both slices on the same numbers so the inclusive/exclusive stop rule is impossible to miss."
      controls={
        <>
          <ChipsCtl
            label="accessor"
            value={mode}
            options={[
              { value: "col" as const, label: 'df["col"]' },
              { value: "cols" as const, label: "df[[a, b]]" },
              { value: "loc" as const, label: "df.loc[…]" },
              { value: "iloc" as const, label: "df.iloc[…]" },
            ]}
            onChange={setMode}
          />
          {mode === "col" && (
            <SelectCtl
              label="column"
              value={oneCol}
              options={ALL_COLS.map((n) => ({ value: n, label: n }))}
              onChange={setOneCol}
            />
          )}
          {mode === "cols" && (
            <>
              <SelectCtl
                label="first column"
                value={colA}
                options={ALL_COLS.map((n) => ({ value: n, label: n }))}
                onChange={(v) => {
                  setColA(v);
                  if (v === colB) setColB(ALL_COLS.find((n) => n !== v)!);
                }}
              />
              <SelectCtl
                label="second column"
                value={colB}
                options={ALL_COLS.filter((n) => n !== colA).map((n) => ({ value: n, label: n }))}
                onChange={setColB}
              />
            </>
          )}
          {(mode === "loc" || mode === "iloc") && (
            <>
              <RangeCtl
                label="slice start"
                value={start}
                min={0}
                max={8}
                onChange={(v) => {
                  setStart(v);
                  setStop((s) => Math.max(s, v));
                }}
              />
              <RangeCtl label="slice stop" value={stop} min={start} max={9} onChange={setStop} />
              <ChipsCtl
                label="columns"
                value={preset}
                options={COL_PRESETS.map((p) => ({ value: p.value, label: p.label }))}
                onChange={setPreset}
              />
            </>
          )}
        </>
      }
      viz={
        <Stage>
          {mode === "col" && (
            <>
              <Label>df — the {oneCol} column spotlighted</Label>
              <DataTable
                frame={SALES}
                maxRows={10}
                dense
                caption="source"
                styler={{
                  colTone: (c) => (c === oneCol ? 4 : undefined),
                  cellState: (r, c) => (c === oneCol ? "selected" : undefined),
                }}
              />
              <div className="mt-3">
                <Label>result — df["{oneCol}"]</Label>
                <DataTable frame={colResult} maxRows={10} dense caption="a Series: one column + the index" />
              </div>
            </>
          )}
          {mode === "cols" && (
            <>
              <Label>df — {colA} and {colB} spotlighted</Label>
              <DataTable
                frame={SALES}
                maxRows={10}
                dense
                caption="source"
                styler={{
                  colTone: (c) => (c === colA ? 4 : c === colB ? 2 : undefined),
                  cellState: (r, c) => (c === colA || c === colB ? "selected" : undefined),
                }}
              />
              <div className="mt-3">
                <Label>result — df[[&quot;{colA}&quot;, &quot;{colB}&quot;]]</Label>
                <DataTable frame={twoResult} maxRows={10} dense caption="a new DataFrame, columns in list order" />
              </div>
            </>
          )}
          {(mode === "loc" || mode === "iloc") && (
            <>
              <Label>source — moss: both slices · rose: loc only · dim: neither</Label>
              <DataTable
                frame={SALES}
                maxRows={10}
                dense
                caption="source"
                styler={{
                  rowState: (r) => (keptLoc.has(r) || keptIloc.has(r) ? "kept" : "dropped"),
                  rowTone: (r) => (keptLoc.has(r) && !keptIloc.has(r) ? 2 : 4),
                  cellState: (r, c) => (keptIloc.has(r) ? "selected" : undefined),
                }}
              />
              <div className="mt-3">
                <Callout>
                  <p>
                    <span className="font-mono font-semibold">df.loc[{start}:{stop}]</span> → rows {start} … {stop} ={" "}
                    <strong>{nRows(locResult)} rows</strong> — stop label <strong>INCLUDED</strong>
                  </p>
                  <p>
                    <span className="font-mono font-semibold">df.iloc[{start}:{stop}]</span> → rows {start} … {stop - 1} ={" "}
                    <strong>{nRows(ilocResult)} rows</strong> — stop position <strong>EXCLUDED</strong>
                  </p>
                  <p className="text-ink-2">
                    Row {stop} exists only in the loc result. That one row is the whole rule.
                  </p>
                </Callout>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>loc result — {nRows(locResult)} rows</Label>
                  <DataTable
                    frame={locResult}
                    maxRows={10}
                    dense
                    caption={`df.loc[${start}:${stop}${colsPy}]`}
                    styler={{ rowTone: (r) => (locResult.index[r] === stop ? 2 : undefined) }}
                  />
                </div>
                <div>
                  <Label>iloc result — {nRows(ilocResult)} rows</Label>
                  <DataTable
                    frame={ilocResult}
                    maxRows={10}
                    dense
                    caption={`df.iloc[${start}:${stop}${colsPy}]`}
                  />
                </div>
              </div>
              <div className="mt-3">
                <StatChips
                  tone={TONE}
                  items={[
                    { label: "loc rows", value: String(nRows(locResult)) },
                    { label: "iloc rows", value: String(nRows(ilocResult)) },
                    { label: "difference", value: `row ${stop}` },
                  ]}
                />
              </div>
            </>
          )}
        </Stage>
      }
      code={code}
      explanation={explanation}
    />
  );
}

// ---------------------------------------------------------------------------
// 4 · boolean filtering
// ---------------------------------------------------------------------------

const FILTER_COLS: Record<string, { min: number; max: number; step: number }> = {
  units: { min: 50, max: 200, step: 5 },
  price: { min: 9, max: 15, step: 0.5 },
  returned: { min: 0, max: 5, step: 1 },
};

const rangeFor = (c: string) => FILTER_COLS[c] ?? { min: 0, max: 100, step: 1 };
const fmtVal = (c: string, v: number) => (c === "price" && Number.isInteger(v) ? v.toFixed(1) : String(v));

export function FilteringDemo() {
  const [colA, setColA] = useState("units");
  const [opA, setOpA] = useState<FilterCmp>(">");
  const [valA, setValA] = useState(120);
  const [useB, setUseB] = useState(false);
  const [colB, setColB] = useState("price");
  const [opB, setOpB] = useState<FilterCmp>("<=");
  const [valB, setValB] = useState(10);
  const [how, setHow] = useState<"and" | "or">("and");

  const fa = filterNumeric(SALES, colA, opA, valA);
  const fb = useB ? filterNumeric(SALES, colB, opB, valB) : null;
  const combinedMask = fb ? combineMasks(fa.mask, fb.mask, how) : fa.mask;
  const final = applyMask(SALES, combinedMask);

  const exprA = `df["${colA}"] ${opA} ${fmtVal(colA, valA)}`;
  const exprB = `df["${colB}"] ${opB} ${fmtVal(colB, valB)}`;
  const combinedExpr = `(${exprA}) ${how === "and" ? "&" : "|"} (${exprB})`;
  const nullInA = colOf(SALES, colA)!.values.filter((v) => v === null).length;
  const cmpOptions = ([">", "<", ">=", "<=", "==", "!="] as FilterCmp[]).map((o) => ({ value: o, label: o }));

  const code = `import pandas as pd

${pyDf(SALES)}
mask = ${exprA}
result = df[mask]          # or the one-liner df[${exprA}]
print(result)${
    useB
      ? `

# two conditions: & (and) / | (or) — the parentheses are NOT optional
both = df[${combinedExpr}]
print(both)`
      : ""
  }`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · filtering"
      title="Build a mask, then let the mask pick the rows"
      subtitle="A comparison makes a boolean Series; df[mask] keeps exactly the True rows. Add a second condition and combine it with & (and) or | (or)."
      controls={
        <>
          <SelectCtl
            label="condition A — column"
            value={colA}
            options={Object.keys(FILTER_COLS).map((n) => ({ value: n, label: n }))}
            onChange={(v) => {
              setColA(v);
              const r = rangeFor(v);
              setValA(Math.min(Math.max(valA, r.min), r.max));
            }}
          />
          <ChipsCtl label="operator" value={opA} options={cmpOptions} onChange={setOpA} />
          <RangeCtl
            label="value"
            value={valA}
            min={rangeFor(colA).min}
            max={rangeFor(colA).max}
            step={rangeFor(colA).step}
            onChange={setValA}
            format={(v) => fmtVal(colA, v)}
          />
          <ToggleCtl
            label="add condition B"
            value={useB}
            onChange={setUseB}
            hint="Combine with & (both must hold) or | (either suffices)."
          />
          {useB && (
            <>
              <SelectCtl
                label="condition B — column"
                value={colB}
                options={Object.keys(FILTER_COLS).map((n) => ({ value: n, label: n }))}
                onChange={(v) => {
                  setColB(v);
                  const r = rangeFor(v);
                  setValB(Math.min(Math.max(valB, r.min), r.max));
                }}
              />
              <ChipsCtl label="operator B" value={opB} options={cmpOptions} onChange={setOpB} />
              <RangeCtl
                label="value B"
                value={valB}
                min={rangeFor(colB).min}
                max={rangeFor(colB).max}
                step={rangeFor(colB).step}
                onChange={setValB}
                format={(v) => fmtVal(colB, v)}
              />
              <ChipsCtl
                label="combine with"
                value={how}
                options={[
                  { value: "and" as const, label: "&  (and)" },
                  { value: "or" as const, label: "|  (or)" },
                ]}
                onChange={setHow}
              />
            </>
          )}
        </>
      }
      viz={
        <Stage>
          <Label>the boolean masks — one chip per row</Label>
          <div className="space-y-2">
            <MaskStrip mask={fa.mask} expr={exprA} ariaLabel="condition A mask" />
            {fb && <MaskStrip mask={fb.mask} expr={exprB} ariaLabel="condition B mask" />}
            {fb && <MaskStrip mask={combinedMask} expr={combinedExpr} ariaLabel="combined mask" />}
          </div>
          <div className="mt-3">
            <Label>source — surviving rows tinted</Label>
            <DataTable
              frame={SALES}
              maxRows={10}
              dense
              caption="source"
              styler={{
                rowTone: (r) => (combinedMask[r] ? 4 : undefined),
                rowState: (r) => (combinedMask[r] ? "kept" : "dropped"),
              }}
            />
          </div>
          <div className="mt-3">
            <Label>result — df[{fb ? "combined mask" : "mask"}]</Label>
            <DataTable
              frame={final.result}
              maxRows={10}
              dense
              caption={`${nRows(final.result)} of ${nRows(SALES)} rows survive`}
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "rows kept", value: `${nRows(final.result)} / ${nRows(SALES)}` },
                { label: "rows dropped", value: String(nRows(SALES) - nRows(final.result)) },
                { label: `NaN in ${colA}`, value: `${nullInA} → False` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption={
        useB
          ? "& and | are bitwise operators with higher precedence than comparisons — without the parentheses Python would try to compute df.units > (120 & df.price) and fail."
          : "Comparisons with NaN evaluate to False, so rows with missing values can never pass a numeric filter — row 4 (Eli) is silently excluded here."
      }
      explanation={
        <>
          <p>
            Filtering is two steps: <strong>make a mask, then apply it</strong>.{" "}
            <span className="font-mono">{exprA}</span> is a boolean Series — true exactly where the comparison holds —
            and <span className="font-mono">df[mask]</span> keeps those rows:{" "}
            <strong>
              {fa.mask.filter(Boolean).length} of {fa.mask.length}
            </strong>{" "}
            for condition A alone.
          </p>
          <p>
            {useB ? (
              <>
                Two masks combine element-wise: <span className="font-mono">&amp;</span> keeps rows where{" "}
                <em>both</em> hold, <span className="font-mono">|</span> rows where <em>either</em> holds — currently{" "}
                <strong>
                  {nRows(final.result)} of {nRows(SALES)}
                </strong>{" "}
                with {how === "and" ? "and" : "or"}. The parentheses are load-bearing: <span className="font-mono">&amp;</span>{" "}
                binds tighter than <span className="font-mono">&gt;</span> in Python.
              </>
            ) : (
              <>
                Turn on condition B to combine two comparisons — pandas uses the bitwise{" "}
                <span className="font-mono">&amp;</span> and <span className="font-mono">|</span> rather than the{" "}
                <span className="font-mono">and</span>/<span className="font-mono">or</span> keywords, because those
                cannot be overridden element-wise.
              </>
            )}
          </p>
          <p>
            Every comparison with NaN is <strong>False</strong>: {colA} has {nullInA} missing value
            {nullInA === 1 ? "" : "s"}, and no operator can make such a row pass — the missing-values demo shows how to
            repair that before filtering.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 5 · sorting
// ---------------------------------------------------------------------------

export function SortingDemo() {
  const [by, setBy] = useState("units");
  const [desc, setDesc] = useState(true);
  const [thenBy, setThenBy] = useState("none");
  const [thenDesc, setThenDesc] = useState(false);

  const trace = sortFrame(SALES, by, desc, thenBy === "none" ? undefined : thenBy, thenDesc);
  const newPos = new Map<number, number>(); // source row → position in the sorted output
  trace.order.forEach((src, out) => newPos.set(src, out));
  const keyVals = colOf(SALES, by)!.values;

  // ties on the primary key — where a stable sort shows its value
  const tieGroups = new Map<string, number[]>();
  keyVals.forEach((v, r) => {
    const k = formatCell(v);
    if (!tieGroups.has(k)) tieGroups.set(k, []);
    tieGroups.get(k)!.push(r);
  });
  const ties = [...tieGroups.entries()].filter(([, rows]) => rows.length > 1);

  const thenOptions = [{ value: "none", label: "none — single key" }, ...ALL_COLS.filter((n) => n !== by).map((n) => ({ value: n, label: n }))];
  const hasNullKey = keyVals.some((v) => v === null);
  const naPos = hasNullKey && !desc ? `, na_position="first"` : "";
  const byList = thenBy === "none" ? `"${by}"` : `["${by}", "${thenBy}"]`;
  const ascList = thenBy === "none" ? `${!desc}` : `[${!desc}, ${!thenDesc}]`;

  const code = `import pandas as pd

${pyDf(SALES)}
out = df.sort_values(by=${byList}, ascending=${ascList}${naPos}, kind="stable")
print(out)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · sort_values"
      title="Sorting reorders rows, never values"
      subtitle="Pick a key, a direction, and an optional tie-breaker. The strip below the source table maps every row to its new position; the sorted frame on the right of the arrow is the engine's output."
      controls={
        <>
          <SelectCtl label="sort by" value={by} options={ALL_COLS.map((n) => ({ value: n, label: n }))} onChange={setBy} />
          <ToggleCtl label="descending" value={desc} onChange={setDesc} hint="Ascending is the pandas default." />
          <SelectCtl
            label="secondary key"
            value={thenBy}
            options={thenOptions}
            onChange={(v) => {
              setThenBy(v);
              if (v === by) setBy(ALL_COLS.find((n) => n !== v)!);
            }}
          />
          {thenBy !== "none" && <ToggleCtl label="secondary descending" value={thenDesc} onChange={setThenDesc} />}
        </>
      }
      viz={
        <Stage>
          <Label>source → new position (sorted by {by} {desc ? "desc" : "asc"}, then {thenBy === "none" ? "original order" : `${thenBy} ${thenDesc ? "desc" : "asc"}`})</Label>
          <div className="flex flex-wrap gap-1" role="group" aria-label="row reorder map">
            {SALES.index.map((_, r) => (
              <span
                key={r}
                className={cn(
                  "rounded-md border px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                  newPos.get(r) === r ? "border-border-subtle bg-surface text-ink-3" : "border-viz-6/50 bg-viz-6/15 text-ink",
                )}
                title={`row ${r} (${formatCell(keyVals[r])}) moves to position ${newPos.get(r)}`}
              >
                {r}→{newPos.get(r)}
              </span>
            ))}
          </div>
          <div className="mt-3">
            <Label>source — sort keys spotlighted</Label>
            <DataTable
              frame={SALES}
              maxRows={10}
              dense
              caption="source"
              styler={{
                cellState: (r, c) => (c === by ? "selected" : c === thenBy ? "grouped" : undefined),
              }}
            />
          </div>
          <div className="mt-3">
            <Label>result — df.sort_values()</Label>
            <DataTable
              frame={trace.result}
              maxRows={10}
              dense
              caption={`sorted by ${by}${thenBy === "none" ? "" : `, then ${thenBy}`}`}
              styler={{ cellState: (r, c) => (c === by ? "selected" : c === thenBy ? "grouped" : undefined) }}
            />
          </div>
          {ties.length > 0 && (
            <div className="mt-3">
              <Callout>
                <p>
                  <strong>Ties on {by}:</strong>{" "}
                  {ties
                    .slice(0, 3)
                    .map(([v, rows]) => `${v} on rows ${rows.join(" and ")}`)
                    .join(" · ")}
                  . A <em>stable</em> sort keeps those rows in their original order — flip the direction and check the
                  strip above: equal keys never swap places.
                </p>
              </Callout>
            </div>
          )}
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "rows", value: String(nRows(trace.result)) },
                { label: "key", value: by },
                { label: "direction", value: desc ? "desc" : "asc" },
                { label: "ties on key", value: String(ties.reduce((p, [, rows]) => p + rows.length, 0)) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="pandas' default sort kind (quicksort) is not stable — pass kind='stable' (or 'mergesort') when the order of tied rows must be reproducible. The engine always sorts stably."
      explanation={
        <>
          <p>
            <span className="font-mono">sort_values</span> moves <strong>whole rows</strong>, not cells: each row keeps
            all five of its values and only its position changes. The map strip above shows the round trip — row{" "}
            {trace.order[0]} becomes position 0, row {trace.order[nRows(trace.result) - 1]} sinks to the bottom.
          </p>
          <p>
            A secondary key only ever breaks <strong>ties</strong> on the primary one — it never re-orders rows the first
            key already separated. That is lexicographic ordering, the same rule a phone book uses (surname, then
            given name).
          </p>
          <p>
            <strong>Stability</strong> is the promise that equal keys keep their original order. It matters for
            reproducibility: with {by} as the key there {ties.length === 1 ? "is one tie group" : `are ${ties.length} tie groups`}{" "}
            on screen right now, and pandas&rsquo; default quicksort would be free to shuffle them. NaN always sorts to{" "}
            {desc ? "the end (the pandas default)" : 'the front here — the panel adds na_position="first" to match'}.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 6 · groupby — split / apply / combine
// ---------------------------------------------------------------------------

const GROUP_AGGS: AggFn[] = ["sum", "mean", "count", "min", "max", "median", "nunique"];
const VALUE_COLS = ["units", "price", "returned"];

export function GroupByDemo() {
  const [group, setGroup] = useState("region");
  const [valueCol, setValueCol] = useState("units");
  const [agg, setAgg] = useState<AggFn>("sum");

  const buckets = groupBy(SALES, group);
  const aggs = aggregateGroups(SALES, buckets, valueCol, agg);
  const sizes = valueCounts(SALES, group);
  const combine = frameOf(
    aggs.map(({ value }) => ({ [valueCol]: value }) as Record<string, CellValue>),
    { index: aggs.map((a) => a.key), indexName: group },
  );

  const code = `import pandas as pd

${pyDf(SALES)}
result = df.groupby("${group}")["${valueCol}"].${agg}()
print(result)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · groupby"
      title="Split, apply, combine — the one idea behind groupby"
      subtitle="The table shatters into one card per group; each card reduces its member rows to a single number; the numbers glue back into a small result table. Nothing is computed until you choose the aggregation."
      controls={
        <>
          <SelectCtl
            label="group by"
            value={group}
            options={["region", "rep"].map((n) => ({ value: n, label: n }))}
            onChange={setGroup}
          />
          <SelectCtl
            label="value column"
            value={valueCol}
            options={VALUE_COLS.map((n) => ({ value: n, label: n }))}
            onChange={setValueCol}
          />
          <ChipsCtl
            label="aggregation"
            value={agg}
            options={GROUP_AGGS.map((a) => ({ value: a, label: a }))}
            onChange={setAgg}
          />
        </>
      }
      viz={
        <Stage>
          <Label>1 · split — the rows of each {group} group</Label>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((s) => (
              <span
                key={s.value}
                className="rounded-md border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10.5px] tabular-nums text-ink-3"
              >
                {group}={s.value}: {s.count} rows
              </span>
            ))}
          </div>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {buckets.map((b, i) => (
              <div key={b.key} className={cn("rounded-xl border p-2.5", TONE_CLASS[i % TONE_CLASS.length])}>
                <p className="mb-1.5 font-mono text-[11px] font-semibold text-ink">
                  {group} == &quot;{b.key}&quot; · {b.rows.length} rows
                </p>
                <DataTable
                  frame={takeRows(SALES, b.rows)}
                  maxRows={6}
                  dense
                  ariaLabel={`group ${b.key} member rows`}
                  styler={{
                    rowTone: () => i,
                    cellState: (r, c) => (c === valueCol ? "selected" : undefined),
                  }}
                />
                <p className="mt-1.5 font-mono text-[11px] text-ink-2">
                  2 · apply — {AGG_LABEL[agg]}(
                  {b.rows
                    .map((r) => formatCell(colOf(SALES, valueCol)!.values[r]))
                    .slice(0, 4)
                    .join(", ")}
                  {b.rows.length > 4 ? ", …" : ""}) ={" "}
                  <strong>{formatCell(aggs[i].value)}</strong>
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Label>3 · combine — one row per group</Label>
            <DataTable
              frame={combine}
              maxRows={10}
              dense
              caption={`df.groupby("${group}")["${valueCol}"].${agg}() — a Series indexed by ${group}`}
              styler={{ cellState: (r, c) => (c === valueCol ? "selected" : undefined) }}
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "groups", value: String(buckets.length) },
                { label: "rows", value: String(nRows(SALES)) },
                { label: "result", value: `${buckets.length} × 1` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <strong>split</strong> — the frame is cut into {buckets.length} cards, one per distinct {group}; each card
            lists its member rows with their source positions. <strong>apply</strong> — every card independently reduces
            its <span className="font-mono">{valueCol}</span> values with{" "}
            <span className="font-mono">{AGG_LABEL[agg]}</span>. <strong>combine</strong> — the per-group numbers become
            the small table at the bottom, one row per group key.
          </p>
          <p>
            A <span className="font-mono">GroupBy</span> object is <strong>lazy</strong>:{" "}
            <span className="font-mono">df.groupby(&quot;{group}&quot;)</span> only records the split. No number exists
            until the aggregation is called — switch the agg chips and watch every card re-reduce.
          </p>
          <p>
            The aggregation sees only the group&rsquo;s <strong>non-missing</strong> values. West&rsquo;s{" "}
            <span className="font-mono">units</span> are [90, NaN]: its sum is 90, its count is 1, and its mean is 90 —
            Eli&rsquo;s missing units are skipped, not treated as zero. That is the same NaN-skipping rule as the
            aggregations demo below.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 7 · aggregations
// ---------------------------------------------------------------------------

export function AggregationsDemo() {
  const [colName, setColName] = useState("units");
  const [agg, setAgg] = useState<AggFn>("mean");
  const [picked, setPicked] = useState<number | null>(null);

  const col = colOf(SALES, colName)!;
  const xs = col.values.filter((v): v is number => typeof v === "number");
  const value = aggregateValues(xs, agg);
  const ms = meanSteps(xs);
  const sortedXs = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sortedXs.length / 2);
  const even = sortedXs.length % 2 === 0;
  const maxAbsDev = Math.max(...xs.map((x) => Math.abs(x - ms.mean)), 1);
  const nanCount = nRows(SALES) - xs.length;

  const aggFormula: Record<AggFn, string> = {
    sum: "add every non-NaN value",
    mean: "sum ÷ count",
    count: "how many values are present (not NaN)",
    min: "the smallest value",
    max: "the largest value",
    median: "the middle of the sorted values",
    std: "square root of the averaged squared deviations (÷ n−1)",
    nunique: "how many distinct values",
  };

  const code = `import pandas as pd

${pyDf(SALES)}
s = df["${colName}"]
print(s.${agg}())     # ${aggFormula[agg]}
print(s.count())   # ${xs.length} — NaN values are skipped, not zero`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · aggregation"
      title="One column, one number — and the arithmetic behind it"
      subtitle="Pick a column and an aggregation. Mean breaks into its real sum and count, median shows the sorted values with the middle marked, and std draws each value's deviation from the mean."
      controls={
        <>
          <SelectCtl
            label="column"
            value={colName}
            options={VALUE_COLS.map((n) => ({ value: n, label: `df["${n}"]` }))}
            onChange={setColName}
          />
          <ChipsCtl
            label="aggregation"
            value={agg}
            options={(["mean", "median", "std", "sum", "min", "max", "count", "nunique"] as AggFn[]).map((a) => ({
              value: a,
              label: a,
            }))}
            onChange={setAgg}
          />
        </>
      }
      viz={
        <Stage>
          <Label>the Series being reduced — df[&quot;{colName}&quot;]</Label>
          <SeriesStrip
            index={SALES.index}
            values={col.values}
            label={`df["${colName}"]`}
            dtype={col.dtype}
            onPick={setPicked}
            picked={picked}
            ariaLabel="series being aggregated"
          />
          {picked !== null && (
            <div className="mt-3 rounded-lg border border-viz-6/40 bg-viz-6/10 px-3 py-2 font-mono text-[12px] text-ink">
              df["{colName}"].iloc[{picked}] = {formatCell(col.values[picked])}
              {col.values[picked] === null ? " — excluded from every aggregation above" : ""}
            </div>
          )}
          <div className="mt-3 space-y-3">
            {agg === "mean" && (
              <div className="rounded-xl border border-border-subtle bg-surface px-3 py-2.5 font-mono text-[12.5px] text-ink-2">
                <p>
                  sum = <strong className="text-ink">{ms.sum}</strong> ÷ count ={" "}
                  <strong className="text-ink">{ms.count}</strong> → mean ={" "}
                  <strong className="text-ink">{formatCell(ms.mean)}</strong>
                </p>
                <p className="mt-1 text-[11px] text-ink-3">
                  {nanCount} NaN value{nanCount === 1 ? "" : "s"} excluded from both the sum and the count — the mean is
                  over the {xs.length} values that exist.
                </p>
              </div>
            )}
            {agg === "median" && (
              <div>
                <p className="mb-1.5 font-mono text-[11.5px] text-ink-3">
                  sorted values — the middle {even ? "two" : "one"} marked:
                </p>
                <SeriesStrip
                  index={sortedXs.map((_, i) => i)}
                  values={sortedXs}
                  label="sorted"
                  dtype=""
                  toneOf={(i) => (even ? (i === mid - 1 || i === mid ? 4 : undefined) : i === mid ? 4 : undefined)}
                  ariaLabel="sorted values for the median"
                />
                <p className="mt-1.5 font-mono text-[11.5px] text-ink-2">
                  {even
                    ? `even count → mean of the two middle values (${formatCell(sortedXs[mid - 1])} + ${formatCell(sortedXs[mid])}) / 2 = ${formatCell(value)}`
                    : `odd count → the middle value is ${formatCell(value)}`}
                </p>
              </div>
            )}
            {agg === "std" && (
              <div className="rounded-xl border border-border-subtle bg-surface px-3 py-2.5">
                <p className="mb-2 font-mono text-[11.5px] text-ink-3">
                  deviations from the mean ({formatCell(ms.mean)}) — bar length = |x − mean|:
                </p>
                <div className="space-y-1">
                  {xs.map((x, i) => {
                    const dev = x - ms.mean;
                    const pct = Math.max((Math.abs(dev) / maxAbsDev) * 100, 2);
                    return (
                      <div key={i} className="flex items-center gap-2 font-mono text-[10.5px] tabular-nums">
                        <span className="w-10 text-right text-ink-2">{formatCell(x)}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-sm bg-surface-inset">
                          <span
                            className={cn(
                              "block h-full rounded-sm",
                              dev >= 0 ? "bg-viz-6/60" : "bg-viz-4/60",
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="w-14 text-right text-ink-3">
                          {dev >= 0 ? "+" : ""}
                          {dev.toFixed(1)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-2 font-mono text-[11.5px] text-ink-2">
                  std = √( Σ(x − mean)² / (n − 1) ) = <strong>{formatCell(value)}</strong>
                </p>
              </div>
            )}
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: `${agg}(${colName})`, value: formatCell(value) },
                { label: "count", value: `${xs.length} / ${nRows(SALES)}` },
                { label: "NaN skipped", value: String(nanCount) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            An aggregation collapses a Series to one scalar. The headline number is{" "}
            <span className="font-mono">
              {agg}({colName}) = {formatCell(value)}
            </span>{" "}
            — but every aggregation here is <em>shown apart</em>: for the mean you can read the actual sum ({ms.sum}) and
            the actual count ({ms.count}) that produced it.
          </p>
          <p>
            <strong>NaN is skipped, never zeroed.</strong> The column holds {nRows(SALES)} rows but only {xs.length}{" "}
            values, so count is {xs.length} — filling the {nanCount} gap with 0 would drag the mean down to a lie. This
            is the same rule groupby uses inside every group.
          </p>
          <p>
            The median sorts first: {even ? "with an even count it averages the two middle values" : "with an odd count it is exactly the middle sorted value"}.{" "}
            <span className="font-mono">std</span> uses the <em>sample</em> divisor n−1 = {xs.length - 1} — pandas&rsquo;
            default (ddof=1), and the engine matches it exactly; NumPy&rsquo;s{" "}
            <span className="font-mono">np.std</span> defaults to the population divisor n, a classic trap.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 8 · merge
// ---------------------------------------------------------------------------

const ORDERS: Frame = frameOf([
  { key: "k1", item: "pen", qty: 100 },
  { key: "k2", item: "mug", qty: 40 },
  { key: "k3", item: "hat", qty: 75 },
  { key: "k5", item: "mat", qty: 25 },
]);
const PRICES: Frame = frameOf([
  { key: "k1", price: 0.6 },
  { key: "k2", price: 4.25 },
  { key: "k4", price: 12.0 },
  { key: "k3", price: 9.5 },
]);

export function MergingDemo() {
  const [how, setHow] = useState<MergeHow>("left");
  const trace = mergeFrames(ORDERS, PRICES, "key", how);

  const leftKeys = ORDERS.columns[0].values.map((v) => formatCell(v));
  const rightKeys = PRICES.columns[0].values.map((v) => formatCell(v));
  const bothKeys = leftKeys.filter((k) => rightKeys.includes(k));
  const leftOnlyKeys = leftKeys.filter((k) => !rightKeys.includes(k));
  const rightOnlyKeys = rightKeys.filter((k) => !leftKeys.includes(k));
  const leftSurvives = (r: number) => (how === "inner" || how === "right" ? trace.leftMatched[r] : true);
  const rightSurvives = (r: number) => (how === "inner" || how === "left" ? trace.rightMatched[r] : true);
  const matchedPairs = trace.pairs.filter((p) => p.l >= 0 && p.r >= 0).length;

  const code = `import pandas as pd

${pyDf(ORDERS, "orders")}
${pyDf(PRICES, "prices")}
merged = pd.merge(orders, prices, on="key", how="${how}", indicator=True)
print(merged)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · merge"
      title="Two tables, one key — four survivorship rules"
      subtitle="orders carries keys k1, k2, k3, k5; prices carries k1, k2, k4, k3. The how= chips decide which unmatched rows live, and the _merge column tells you where every row came from."
      controls={
        <ChipsCtl
          label="how"
          value={how}
          options={[
            { value: "inner" as const, label: "inner" },
            { value: "left" as const, label: "left" },
            { value: "right" as const, label: "right" },
            { value: "outer" as const, label: "outer" },
          ]}
          onChange={setHow}
        />
      }
      viz={
        <Stage>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>left — orders</Label>
              <DataTable
                frame={ORDERS}
                maxRows={8}
                dense
                caption="4 rows"
                styler={{
                  rowState: (r) => (leftSurvives(r) ? "kept" : "dropped"),
                  cellState: (r, c) => (c === "key" && trace.leftMatched[r] ? "selected" : undefined),
                }}
              />
            </div>
            <div>
              <Label>right — prices</Label>
              <DataTable
                frame={PRICES}
                maxRows={8}
                dense
                caption="4 rows"
                styler={{
                  rowState: (r) => (rightSurvives(r) ? "kept" : "dropped"),
                  cellState: (r, c) => (c === "key" && trace.rightMatched[r] ? "selected" : undefined),
                }}
              />
            </div>
          </div>
          <div className="mt-3">
            <Label>key matching — static anatomy of the two tables</Label>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-md border border-viz-6/50 bg-viz-6/15 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                both: {bothKeys.join(" ")}
              </span>
              <span className="rounded-md border border-viz-2/50 bg-viz-2/10 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                left-only: {leftOnlyKeys.join(" ") || "—"}
              </span>
              <span className="rounded-md border border-viz-9/50 bg-viz-9/10 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                right-only: {rightOnlyKeys.join(" ") || "—"}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <Label>pairing ledger — how each output row was built (how=&quot;{how}&quot;)</Label>
            <div className="flex flex-wrap gap-1.5">
              {trace.pairs.map((p, i) => {
                const matched = p.l >= 0 && p.r >= 0;
                return (
                  <span
                    key={i}
                    className={cn(
                      "rounded-md border px-2 py-0.5 font-mono text-[10.5px] tabular-nums",
                      matched
                        ? "border-viz-6/50 bg-viz-6/15 text-ink"
                        : p.l >= 0
                          ? "border-viz-2/50 bg-viz-2/10 text-ink"
                          : "border-viz-9/50 bg-viz-9/10 text-ink",
                    )}
                  >
                    {p.l >= 0 ? `L${p.l}·${leftKeys[p.l]}` : "∅"} ↔ {p.r >= 0 ? `R${p.r}·${rightKeys[p.r]}` : "∅"}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-3">
            <Label>result — pd.merge(..., how=&quot;{how}&quot;)</Label>
            <DataTable
              frame={trace.result}
              maxRows={12}
              dense
              caption={`${nRows(trace.result)} rows × ${trace.result.columns.length} columns — _merge tells each row's origin`}
              styler={{
                colTone: (c) => (c === "key" ? 4 : c === "_merge" ? 2 : undefined),
                cellState: (r, c) =>
                  c === "key"
                    ? "key"
                    : c === "_merge"
                      ? trace.result.columns[trace.result.columns.length - 1].values[r] === "both"
                        ? "selected"
                        : "grouped"
                      : undefined,
              }}
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "result rows", value: String(nRows(trace.result)) },
                { label: "matched pairs", value: String(matchedPairs) },
                { label: "left-only", value: String(trace.pairs.filter((p) => p.l >= 0 && p.r < 0).length) },
                { label: "right-only", value: String(trace.pairs.filter((p) => p.l < 0 && p.r >= 0).length) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="indicator=True adds the _merge column the engine shows by default: both / left_only / right_only — the fastest way to debug a merge that 'lost' rows."
      explanation={
        <>
          <p>
            <span className="font-mono">merge</span> lines two tables up <strong>row by row on a shared key column</strong>.
            The anatomy never changes: k1, k2, k3 exist on both sides; k5 exists only in orders; k4 only in prices. Only{" "}
            <span className="font-mono">how</span> changes — inner keeps the 3 matched pairs, left keeps them plus k5
            (price NaN), right follows the prices table and keeps k4, outer keeps everything:{" "}
            <strong>{nRows(trace.result)} rows</strong> right now.
          </p>
          <p>
            The ledger above shows the plumbing: <span className="font-mono">L0·k1 ↔ R0·k1</span> means output row 0 was
            welded from left row 0 and right row 0; <span className="font-mono">∅</span> marks a side that contributed
            nothing — those cells arrive as NaN.
          </p>
          <p>
            These are SQL join types: inner = <em>INNER JOIN</em>, left/right = <em>LEFT/RIGHT OUTER JOIN</em>, outer ={" "}
            <em>FULL OUTER JOIN</em>. One warning for real work: if keys repeat on both sides, merge produces the{" "}
            <em>cartesian product</em> per key — pass <span className="font-mono">validate=&quot;one_to_one&quot;</span>{" "}
            when you know the shape should be unique.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 9 · join — merging on the index
// ---------------------------------------------------------------------------

const LEFT_MONTHS = ["jan", "feb", "mar", "apr", "may"];
const RIGHT_MONTHS = ["feb", "mar", "may", "jun"];
const JOIN_LEFT: Frame = frameOf(
  LEFT_MONTHS.map((m, i) => ({ month: m, revenue: [120, 135, 150, 142, 160][i] })),
  { index: LEFT_MONTHS, indexName: "month" },
);
const JOIN_RIGHT: Frame = frameOf(
  RIGHT_MONTHS.map((m, i) => ({ month: m, costs: [40, 55, 70, 30][i] })),
  { index: RIGHT_MONTHS, indexName: "month" },
);

export function JoiningDemo() {
  const [how, setHow] = useState<MergeHow>("outer");
  const trace = mergeFrames(JOIN_LEFT, JOIN_RIGHT, "month", how);

  // displayed frames: month lives in the index rail, not as a visible column
  const leftView = selectCols(JOIN_LEFT, ["revenue"]);
  const rightView = selectCols(JOIN_RIGHT, ["costs"]);
  const bothMonths = LEFT_MONTHS.filter((m) => RIGHT_MONTHS.includes(m));
  const leftOnlyMonths = LEFT_MONTHS.filter((m) => !RIGHT_MONTHS.includes(m));
  const rightOnlyMonths = RIGHT_MONTHS.filter((m) => !LEFT_MONTHS.includes(m));
  const leftSurvives = (r: number) => (how === "inner" || how === "right" ? trace.leftMatched[r] : true);
  const rightSurvives = (r: number) => (how === "inner" || how === "left" ? trace.rightMatched[r] : true);

  const code = `import pandas as pd

${pyDf(leftView, "left")}
${pyDf(rightView, "right")}
result = left.join(right, how="${how}")
print(result)
# identical to: pd.merge(left, right, left_index=True, right_index=True, how="${how}")`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · join"
      title="join() is merge() with the index as the key"
      subtitle="Both tables are indexed by month — the key is the index rail, not a column. left knows jan…may, right knows feb, mar, may and jun: three months meet, two are left-only, one is right-only."
      controls={
        <ChipsCtl
          label="how"
          value={how}
          options={[
            { value: "inner" as const, label: "inner" },
            { value: "left" as const, label: "left (join default)" },
            { value: "right" as const, label: "right" },
            { value: "outer" as const, label: "outer" },
          ]}
          onChange={setHow}
        />
      }
      viz={
        <Stage>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>left — revenue, indexed by month</Label>
              <DataTable
                frame={leftView}
                maxRows={8}
                dense
                caption={`${LEFT_MONTHS.length} months`}
                styler={{
                  rowState: (r) => (leftSurvives(r) ? "kept" : "dropped"),
                  cellState: (r, c) => (c === "revenue" && trace.leftMatched[r] ? "selected" : undefined),
                }}
              />
            </div>
            <div>
              <Label>right — costs, indexed by month</Label>
              <DataTable
                frame={rightView}
                maxRows={8}
                dense
                caption={`${RIGHT_MONTHS.length} months`}
                styler={{
                  rowState: (r) => (rightSurvives(r) ? "kept" : "dropped"),
                  cellState: (r, c) => (c === "costs" && trace.rightMatched[r] ? "selected" : undefined),
                }}
              />
            </div>
          </div>
          <div className="mt-3">
            <Label>index matching</Label>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-md border border-viz-6/50 bg-viz-6/15 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                both: {bothMonths.join(" ")}
              </span>
              <span className="rounded-md border border-viz-2/50 bg-viz-2/10 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                left-only: {leftOnlyMonths.join(" ")}
              </span>
              <span className="rounded-md border border-viz-9/50 bg-viz-9/10 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                right-only: {rightOnlyMonths.join(" ")}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <Label>result — left.join(right, how=&quot;{how}&quot;)</Label>
            <DataTable
              frame={trace.result}
              maxRows={12}
              dense
              caption={`${nRows(trace.result)} rows — the engine keeps the join key as a visible column`}
              styler={{
                colTone: (c) => (c === "month" ? 4 : c === "_merge" ? 2 : undefined),
                cellState: (r, c) =>
                  c === "month"
                    ? "key"
                    : c === "_merge"
                      ? trace.result.columns[trace.result.columns.length - 1].values[r] === "both"
                        ? "selected"
                        : "grouped"
                      : undefined,
              }}
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "result rows", value: String(nRows(trace.result)) },
                { label: "matched months", value: String(bothMonths.length) },
                { label: "left-only", value: String(leftOnlyMonths.length) },
                { label: "right-only", value: String(rightOnlyMonths.length) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="In real pandas the result is indexed by month and has no month column; the engine keeps the key as a column so the join is visible. Rows, values and _merge are identical."
      explanation={
        <>
          <p>
            <span className="font-mono">join</span> is a convenience spelling of merge where the <strong>index labels
            are the key</strong>: <span className="font-mono">left.join(right)</span> equals{" "}
            <span className="font-mono">pd.merge(left, right, left_index=True, right_index=True)</span>. No column has
            to be named — the months in the index rails do all the matching.
          </p>
          <p>
            The anatomy: feb, mar, may exist on both sides; jan and apr are left-only; jun exists only in right. How
            picks survivors — currently <strong>{nRows(trace.result)} rows</strong> with{" "}
            <span className="font-mono">how=&quot;{how}&quot;</span>. Note the default differs from merge:{" "}
            <span className="font-mono">join</span> defaults to <span className="font-mono">how=&quot;left&quot;</span>{" "}
            (keep every row of the caller), while <span className="font-mono">merge</span> defaults to{" "}
            <span className="font-mono">&quot;inner&quot;</span>.
          </p>
          <p>
            Index-joins shine for <strong>aligned time series</strong> — monthly revenue against monthly costs — and for
            attaching lookup tables to a frame whose meaningful key is already the index.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 10 · pivot_table — long → wide
// ---------------------------------------------------------------------------

const sortKeys = (keys: string[], numeric: boolean): string[] =>
  numeric ? [...keys].sort((a, b) => Number(a) - Number(b)) : [...keys].sort((a, b) => a.localeCompare(b));

const PIVOT_AGGS: AggFn[] = ["mean", "sum", "min", "max", "median"];

/** the clickable pivot result: engine cells with per-cell provenance on demand */
function PivotGrid({
  frame,
  rowKeys,
  colKeys,
  indexName,
  picked,
  onPick,
}: {
  frame: Frame;
  rowKeys: string[];
  colKeys: string[];
  indexName: string;
  picked: string | null;
  onPick: (rk: string, ck: string) => void;
}) {
  const pickedCol = picked?.split("|")[1];
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border-subtle">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[12px]" aria-label="pivot table">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border-b border-r border-border-subtle bg-surface-inset px-2.5 py-1.5 text-left text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                {indexName}
              </th>
              {colKeys.map((ck) => (
                <th
                  key={ck}
                  className={cn(
                    "whitespace-nowrap border-b border-border-subtle bg-surface-inset px-2.5 py-1.5 font-semibold",
                    pickedCol === ck ? "text-ink" : "text-ink-2",
                  )}
                >
                  {ck}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowKeys.map((rk, i) => (
              <tr key={rk} className="border-b border-border-subtle/60 last:border-0">
                <td className="sticky left-0 z-10 border-r border-border-subtle bg-surface-inset px-2.5 py-1 text-[11px] text-ink-3">
                  {rk}
                </td>
                {colKeys.map((ck, j) => {
                  const v = frame.columns[j].values[i];
                  const isPicked = picked === `${rk}|${ck}`;
                  return (
                    <td key={ck} className="p-0.5">
                      <button
                        type="button"
                        onClick={() => onPick(rk, ck)}
                        className={cn(
                          "w-full whitespace-nowrap rounded-md px-2 py-1 text-center tabular-nums transition-colors",
                          isPicked
                            ? "bg-viz-1/15 font-semibold text-ink"
                            : v === null
                              ? "italic text-ink-3 hover:bg-viz-1/10"
                              : "text-ink-2 hover:bg-viz-1/10",
                        )}
                        aria-label={`pivot cell ${indexName} ${rk}, column ${ck}: ${formatCell(v)}`}
                      >
                        {formatCell(v)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-border-subtle bg-surface-inset px-3 py-1.5 font-mono text-[10px] text-ink-3">
        {rowKeys.length} rows × {colKeys.length} value columns — click any cell to trace its source rows
      </div>
    </div>
  );
}

export function PivotTableDemo() {
  const [indexCol, setIndexCol] = useState("region");
  const [columnsCol, setColumnsCol] = useState("rep");
  const [valueCol, setValueCol] = useState("units");
  const [agg, setAgg] = useState<AggFn>("mean");
  const [fillZero, setFillZero] = useState(false);
  const [picked, setPicked] = useState<string | null>("east|Asha");

  const trace = pivotTable(SALES, indexCol, columnsCol, valueCol, agg, fillZero ? 0 : null);
  const rowNumeric = colOf(SALES, indexCol)!.dtype !== "object";
  const colNumeric = colOf(SALES, columnsCol)!.dtype !== "object";
  const sortedRows = sortKeys(trace.rowKeys, rowNumeric);
  const sortedCols = sortKeys(trace.colKeys, colNumeric);
  const display = selectCols(
    takeRows(trace.result, sortedRows.map((rk) => trace.rowKeys.indexOf(rk))),
    sortedCols,
  );

  const pickedValid = picked !== null && trace.sources.has(picked);
  const pickedSrc = pickedValid && picked ? trace.sources.get(picked)! : [];
  const pickedNums = pickedSrc
    .map((r) => colOf(SALES, valueCol)!.values[r])
    .filter((v): v is number => typeof v === "number");
  const pickedValue = pickedValid && picked ? trace.result.columns[trace.colKeys.indexOf(picked.split("|")[1])].values[trace.rowKeys.indexOf(picked.split("|")[0])] : null;
  const cellCount = trace.rowKeys.length * trace.colKeys.length;
  const filledCells = trace.result.columns.reduce((p, c) => p + c.values.filter((v) => v !== null).length, 0);

  const code = `import pandas as pd

${pyDf(SALES)}
piv = pd.pivot_table(df, index="${indexCol}", columns="${columnsCol}", values="${valueCol}", aggfunc="${agg}"${fillZero ? ", fill_value=0" : ""})
print(piv)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · pivot_table"
      title="Long rows fold into a wide grid"
      subtitle="Every pivot cell aggregates all source rows that share its (index, column) pair. Click a cell to light up the rows it was computed from — try columns=price, where cells really aggregate."
      controls={
        <>
          <SelectCtl
            label="index (rows)"
            value={indexCol}
            options={["region", "rep"].map((n) => ({ value: n, label: n }))}
            onChange={(v) => {
              setIndexCol(v);
              if (v === columnsCol) setColumnsCol(v === "rep" ? "region" : "rep");
              setPicked(null);
            }}
          />
          <SelectCtl
            label="columns"
            value={columnsCol}
            options={["region", "rep", "price"]
              .filter((n) => n !== indexCol)
              .map((n) => ({ value: n, label: n }))}
            onChange={(v) => {
              setColumnsCol(v);
              setPicked(null);
            }}
          />
          <SelectCtl
            label="values"
            value={valueCol}
            options={VALUE_COLS.map((n) => ({ value: n, label: n }))}
            onChange={setValueCol}
          />
          <ChipsCtl
            label="aggfunc"
            value={agg}
            options={PIVOT_AGGS.map((a) => ({ value: a, label: a }))}
            onChange={setAgg}
          />
          <ToggleCtl
            label="fill_value = 0"
            value={fillZero}
            onChange={setFillZero}
            hint="Replace the empty-cell NaN with a number you choose."
          />
        </>
      }
      viz={
        <Stage>
          <Label>pivot result — {indexCol} × {columnsCol}, {agg} of {valueCol}</Label>
          <PivotGrid
            frame={display}
            rowKeys={sortedRows}
            colKeys={sortedCols}
            indexName={indexCol}
            picked={pickedValid ? picked : null}
            onPick={(rk, ck) => setPicked(picked === `${rk}|${ck}` ? null : `${rk}|${ck}`)}
          />
          <div className="mt-3">
            {pickedValid ? (
              <Callout>
                <p className="font-mono text-[11.5px]">
                  ({indexCol}=&quot;{picked.split("|")[0]}&quot;, {columnsCol}=&quot;{picked.split("|")[1]}&quot;) ← source
                  rows [{pickedSrc.join(", ")}]
                </p>
                <p className="mt-1 font-mono text-[11.5px]">
                  {pickedNums.length === 0
                    ? "no source rows — the cell stays NaN (fill_value fills it)"
                    : pickedNums.length === 1
                      ? `one source row → ${agg}(${formatCell(pickedNums[0])}) = ${formatCell(pickedNums[0])}`
                      : `${agg}(${pickedNums.map((v) => formatCell(v)).join(", ")}) = ${formatCell(pickedValue as CellValue)}`}
                </p>
                <p className="mt-1.5 text-[12px] text-ink-2">
                  The matching rows are highlighted in the source table below — the {indexCol} and {columnsCol} cells are
                  the pivot coordinates.
                </p>
              </Callout>
            ) : (
              <Callout>
                <p>
                  Click a pivot cell above to trace which source rows produced it. Cells showing{" "}
                  <span className="font-mono italic">NaN</span> have no source rows at all — pairs that never occur in
                  the long table.
                </p>
              </Callout>
            )}
          </div>
          <div className="mt-3">
            <Label>source — the long table the grid folds from</Label>
            <DataTable
              frame={SALES}
              maxRows={10}
              dense
              caption="source"
              styler={{
                rowTone: (r) => (pickedSrc.includes(r) ? 4 : undefined),
                cellState: (r, c) =>
                  pickedSrc.includes(r) && (c === indexCol || c === columnsCol)
                    ? "key"
                    : pickedSrc.includes(r) && c === valueCol
                      ? "selected"
                      : undefined,
              }}
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "grid", value: `${trace.rowKeys.length} × ${trace.colKeys.length}` },
                { label: "filled cells", value: `${filledCells} / ${cellCount}` },
                { label: "NaN cells", value: String(cellCount - filledCells) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="pandas sorts the row and column labels of the result; the engine's cells are presented in the same sorted order so both panels line up. pivot_table also drops all-NaN rows/columns by default."
      explanation={
        <>
          <p>
            <span className="font-mono">pivot_table</span> answers cross-tabulated questions: &ldquo;mean units for each{" "}
            {indexCol} × {columnsCol} combination?&rdquo; Every <strong>cell aggregates every source row</strong> whose{" "}
            {indexCol} equals the row label <em>and</em> whose {columnsCol} equals the column label — currently{" "}
            <span className="font-mono">{agg}</span> over <span className="font-mono">{valueCol}</span>.
          </p>
          <p>
            With <span className="font-mono">columns=&quot;{columnsCol}&quot;</span> the grid holds{" "}
            {filledCells} of {cellCount} cells — every rep sells in exactly one region, so most pairs never occur and
            their cells are NaN. Switch columns to <span className="font-mono">price</span>: only 4 distinct prices
            exist, so each cell gathers several rows and the {agg} really has work to do (west × 12.5 averages units
            [90, NaN] → 90 — the NaN is skipped, as always).
          </p>
          <p>
            <span className="font-mono">pivot</span> (no <span className="font-mono">_table</span>) is the stricter
            sibling: it <em>reshapes without aggregating</em> and raises an error when a pair repeats.{" "}
            <span className="font-mono">pivot_table</span> is the safe default — it aggregates duplicates instead of
            complaining. The reshaping demo shows the exact round trip.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 11 · missing values
// ---------------------------------------------------------------------------

type MissingStrategy = "drop" | "zero" | "mean" | "ffill";

export function MissingValuesDemo() {
  const [strategy, setStrategy] = useState<MissingStrategy>("drop");

  const report = missingReport(SALES);
  const unitsXs = colOf(SALES, "units")!.values.filter((v): v is number => typeof v === "number");
  const returnedXs = colOf(SALES, "returned")!.values.filter((v): v is number => typeof v === "number");

  let after: Frame;
  let pyLine: string;
  if (strategy === "drop") {
    after = dropna(SALES);
    pyLine = "clean = df.dropna()";
  } else if (strategy === "zero") {
    after = fillna(SALES, { kind: "constant", value: 0 });
    pyLine = "clean = df.fillna(0)";
  } else if (strategy === "mean") {
    // pandas: df.fillna(df.mean(numeric_only=True)) — per-column means
    after = fillna(
      fillna(SALES, { kind: "constant", value: aggregateValues(unitsXs, "mean") }, ["units"]),
      { kind: "constant", value: aggregateValues(returnedXs, "mean") },
      ["returned"],
    );
    pyLine = "clean = df.fillna(df.mean(numeric_only=True))";
  } else {
    after = fillna(SALES, { kind: "ffill" });
    pyLine = "clean = df.ffill()";
  }

  // cells that actually changed (fills), and rows that vanished (drop)
  const survivedRows = new Set(after.index.map((i) => Number(i)));
  const changedKeys = new Set<string>();
  after.columns.forEach((c) => {
    c.values.forEach((v, r) => {
      const srcRow = Number(after.index[r]);
      if (colOf(SALES, c.name)!.values[srcRow] !== v) changedKeys.add(`${r}|${c.name}`);
    });
  });

  const code = `import pandas as pd

${pyDf(SALES)}
print(df.isna().sum())     # NaN count per column
${pyLine}
print(clean)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · missing values"
      title="NaN: find it, then decide its fate"
      subtitle="Three cells are missing — units on row 4 (Eli), returned on rows 3 and 6 (Dee, Gus). Detect them, then drop their rows or fill them; every changed cell is marked."
      controls={
        <ChipsCtl
          label="strategy"
          value={strategy}
          options={[
            { value: "drop" as const, label: "dropna()" },
            { value: "zero" as const, label: "fillna(0)" },
            { value: "mean" as const, label: "fillna(mean)" },
            { value: "ffill" as const, label: "ffill()" },
          ]}
          onChange={setStrategy}
        />
      }
      viz={
        <Stage>
          <Label>detection — df.isna().sum()</Label>
          <div className="space-y-1.5">
            {report.perColumn.map((pc) => {
              const pct = (pc.missing / pc.total) * 100;
              return (
                <div key={pc.name} className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                  <span className="w-20 text-right text-ink-2">{pc.name}</span>
                  <span className="h-2 w-28 overflow-hidden rounded-sm bg-surface-inset">
                    <span
                      className={cn("block h-full rounded-sm", pc.missing > 0 ? "bg-viz-4/70" : "bg-viz-6/50")}
                      style={{ width: `${Math.max(pct, 2)}%` }}
                    />
                  </span>
                  <span className="text-ink-3">
                    {pc.missing} / {pc.total} missing
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-3">
            <BeforeAfter
              beforeLabel="df — NaN marked"
              afterLabel={`${strategy} result`}
              before={
                <DataTable
                  frame={SALES}
                  maxRows={10}
                  dense
                  caption={`${report.total} NaN cells`}
                  styler={{
                    cellState: (r, c) =>
                      report.nullKeys.has(`${r}|${c}`)
                        ? "nan"
                        : undefined,
                    rowState: (r) => (survivedRows.has(r) ? "kept" : "dropped"),
                  }}
                />
              }
              after={
                <DataTable
                  frame={after}
                  maxRows={10}
                  dense
                  caption={`${nRows(after)} rows · ${changedKeys.size} cells changed`}
                  styler={{
                    cellState: (r, c) => (changedKeys.has(`${r}|${c}`) ? "changed" : undefined),
                  }}
                />
              }
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "rows", value: `${nRows(SALES)} → ${nRows(after)}` },
                { label: "cells changed", value: String(changedKeys.size) },
                { label: "NaN remaining", value: String(missingReport(after).total) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <strong>Detect first.</strong> <span className="font-mono">df.isna().sum()</span> counts NaN per column:
            units 1, returned 2 — visible as the rose cells in the before-table. Row 4 (Eli) and rows 3, 6 (Dee, Gus)
            carry them.
          </p>
          <p>
            {strategy === "drop" ? (
              <>
                <strong>dropna()</strong> removes any row containing <em>at least one</em> NaN (how=&quot;any&quot;, the
                default) — the three rows vanish: {nRows(SALES)} → {nRows(after)}. Use{" "}
                <span className="font-mono">subset=[...]</span> to only look at some columns, or{" "}
                <span className="font-mono">how=&quot;all&quot;</span> to drop only fully-empty rows.
              </>
            ) : strategy === "zero" ? (
              <>
                <strong>fillna(0)</strong> writes 0 into each hole — {changedKeys.size} cells changed, all rows kept.
                Cheap, but it tells every later statistic a small lie: the mean of units drops because 0 now counts as a
                real sale.
              </>
            ) : strategy === "mean" ? (
              <>
                <strong>fillna(mean)</strong> patches each column with its own mean — units gets{" "}
                {formatCell(aggregateValues(unitsXs, "mean"))} (mean of the 9 real values), returned gets{" "}
                {formatCell(aggregateValues(returnedXs, "mean"))} (mean of the 8 real values). Column means stay exactly
                what they were, which is why analysts often reach for this first.
              </>
            ) : (
              <>
                <strong>ffill()</strong> (forward fill) copies the previous row&rsquo;s value downward — units row 4
                inherits 60 from row 3, returned row 3 inherits 4 and row 6 inherits 5. It assumes nearby rows are
                similar, which is plausible for time series and dubious for shuffled data. A NaN in the very first row
                would survive: there is nothing above it to copy.
              </>
            )}
          </p>
          <p>
            The trade-off is always the same: <strong>drop loses rows</strong> (and sample size), while{" "}
            <strong>fill invents values</strong> (and biases statistics). Decide per column — never blindly.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 12 · duplicates
// ---------------------------------------------------------------------------

type KeepMode = "first" | "last" | "none";

export function DuplicatesDemo() {
  const [keep, setKeep] = useState<KeepMode>("first");
  const [regionOnly, setRegionOnly] = useState(false);

  const subset = regionOnly ? ["region"] : undefined;
  const dupMask = duplicatedMask(SALES, subset, keep);
  const dupCount = dupMask.filter(Boolean).length;
  const result =
    keep === "none"
      ? applyMask(SALES, dupMask.map((m) => !m)).result // drop_duplicates(keep=False): remove every member
      : dropDuplicates(SALES, subset, keep);
  const keepPy = keep === "none" ? "False" : `"${keep}"`;
  const subsetPy = regionOnly ? ', subset=["region"]' : "";

  const code = `import pandas as pd

${pyDf(SALES)}
print(df.duplicated(keep=${keepPy}${subsetPy}))   # True marks a redundant row
clean = df.drop_duplicates(keep=${keepPy}${subsetPy})
print(clean)`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · duplicated"
      title="Row 9 is row 0 wearing a different name"
      subtitle="An exact duplicate hides in the table — and if you compare on region alone, almost every row becomes a duplicate. keep decides which copy survives; subset decides what 'identical' means."
      controls={
        <>
          <ChipsCtl
            label="keep"
            value={keep}
            options={[
              { value: "first" as const, label: "first" },
              { value: "last" as const, label: "last" },
              { value: "none" as const, label: "none (keep=False)" },
            ]}
            onChange={setKeep}
          />
          <ToggleCtl
            label="subset = [region] only"
            value={regionOnly}
            onChange={setRegionOnly}
            hint="Compare rows on region alone instead of all five columns."
          />
        </>
      }
      viz={
        <Stage>
          <Label>the duplicated mask — df.duplicated(keep=&quot;{keep}&quot;{regionOnly ? ', subset=["region"]' : ""})</Label>
          <MaskStrip mask={dupMask} expr={`df.duplicated(keep=${keepPy}${subsetPy})`} ariaLabel="duplicated mask" />
          <div className="mt-3">
            <BeforeAfter
              beforeLabel="df — duplicates struck through"
              afterLabel="drop_duplicates result"
              before={
                <DataTable
                  frame={SALES}
                  maxRows={10}
                  dense
                  caption={`${dupCount} of ${nRows(SALES)} rows flagged as duplicates`}
                  styler={{
                    rowState: (r) => (dupMask[r] ? "dup" : "kept"),
                    rowTone: (r) => (dupMask[r] ? 2 : 4),
                  }}
                />
              }
              after={
                <DataTable
                  frame={result}
                  maxRows={10}
                  dense
                  caption={`${nRows(result)} rows survive`}
                  styler={{ rowTone: (r) => (result.index[r] === 9 && keep === "last" ? 4 : undefined) }}
                />
              }
            />
          </div>
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "rows", value: `${nRows(SALES)} → ${nRows(result)}` },
                { label: "duplicates", value: String(dupCount) },
                { label: "subset", value: regionOnly ? "region" : "all columns" },
                { label: "keep", value: keep },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <span className="font-mono">duplicated()</span> marks rows whose <em>key</em> was already seen. On all five
            columns only row 9 is a true clone of row 0 — Juno repeats Asha&rsquo;s entire row. Switch the subset to{" "}
            <span className="font-mono">[&quot;region&quot;]</span> and the definition of &ldquo;identical&rdquo;
            collapses to one column: {regionOnly ? "every region occurs more than once, so only the first row of each region is safe" : "6 of 10 rows become duplicates"}.
          </p>
          <p>
            <span className="font-mono">keep</span> picks the survivor: <em>first</em> keeps the earliest copy (row 0
            stays, row 9 goes), <em>last</em> keeps the newest (row 9 stays, row 0 goes), and <em>none</em> —{" "}
            <span className="font-mono">keep=False</span> in pandas — trusts nobody: <strong>every member of a duplicate
            group is dropped</strong>. With subset=region and keep=none that removes all {nRows(SALES)} rows, because no
            region is unique.
          </p>
          <p>
            Real-world use: <span className="font-mono">df.duplicated().sum()</span> is the one-line audit for a
            pipeline — run it before a groupby, because duplicates silently double-count every aggregate they touch.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 13 · the cleaning pipeline
// ---------------------------------------------------------------------------

const DIRTY_ROWS: Array<Record<string, CellValue>> = [
  { city: "  London ", temp_c: "12.5", revenue: "1,200", flags: "ok" },
  { city: "london", temp_c: -999, revenue: "$840.50", flags: "ok" },
  { city: "Paris ", temp_c: "18.0", revenue: "2,450", flags: "?" },
  { city: "PARIS", temp_c: 17.5, revenue: "990", flags: "N/A" },
  { city: " Tokyo", temp_c: "15.2", revenue: "1,700", flags: "ok" },
  { city: "tokyo", temp_c: 82.0, revenue: "1,350", flags: "ok" },
];
const DIRTY: Frame = frameOf(DIRTY_ROWS);

const STEP_ORDER: CleanStepKind[] = ["strip", "lower", "unformat", "sentinel", "astype_float", "clip_outliers"];
const STEP_COLS: Record<CleanStepKind, string[]> = {
  strip: ["city"],
  lower: ["city"],
  unformat: ["revenue"],
  sentinel: ["temp_c", "flags"],
  astype_float: ["temp_c"],
  clip_outliers: ["temp_c"],
};

export function DataCleaningDemo() {
  const [active, setActive] = useState<Record<CleanStepKind, boolean>>({
    strip: true,
    lower: true,
    unformat: true,
    sentinel: true,
    astype_float: true,
    clip_outliers: false,
  });
  const [k, setK] = useState(1.5);

  // run the pipeline in canonical order, collecting each step's changes
  let f: Frame = DIRTY;
  const steps: Array<{ kind: CleanStepKind; changes: number }> = [];
  const changedKeys = new Set<string>();
  for (const kind of STEP_ORDER) {
    if (!active[kind]) continue;
    const res = cleanStep(f, kind, STEP_COLS[kind], kind === "clip_outliers" ? k : undefined);
    steps.push({ kind, changes: res.changes.size });
    res.changes.forEach((_, key) => changedKeys.add(key));
    f = res.frame;
  }
  const clean = f;
  const clip = steps.find((s) => s.kind === "clip_outliers");
  const clipBlind = active.clip_outliers && (!active.sentinel || !active.astype_float);

  const pySteps = steps.flatMap(({ kind }) => {
    if (kind === "clip_outliers") {
      const raw = CLEAN_STEP_META.clip_outliers.code("temp_c", String(k));
      return [raw.replace(".std()", ".std(ddof=0)")]; // the engine clips with population std
    }
    return STEP_COLS[kind].map((c) => CLEAN_STEP_META[kind].code(c));
  });

  const code = `import numpy as np
import pandas as pd

${pyDf(DIRTY)}
${pySteps.join("\n")}
print(df)`;

  return (
    <DemoFrame
      lib="pandas"
      packages={["pandas", "numpy"]}
      eyebrow="pandas · data cleaning"
      title="A dirty table, repaired one verb at a time"
      subtitle="Whitespace, mixed case, thousands separators, −999 sentinels and one 82° spike live in the same six rows. Toggle steps on and off; every repaired cell is marked and counted."
      controls={
        <>
          {STEP_ORDER.map((kind) => (
            <ToggleCtl
              key={kind}
              label={CLEAN_STEP_META[kind].label}
              value={active[kind]}
              onChange={(v) => setActive((a) => ({ ...a, [kind]: v }))}
              hint={`${STEP_COLS[kind].join(", ")} · ${CLEAN_STEP_META[kind].note}`}
            />
          ))}
          {active.clip_outliers && (
            <RangeCtl
              label="k — clip at mean ± k·std"
              value={k}
              min={1}
              max={2}
              step={0.25}
              onChange={setK}
              format={(v) => v.toFixed(2)}
            />
          )}
        </>
      }
      viz={
        <Stage>
          <BeforeAfter
            beforeLabel="df — dirty"
            afterLabel={`df — ${steps.length} step${steps.length === 1 ? "" : "s"} applied`}
            before={<DataTable frame={DIRTY} maxRows={6} dense caption="6 rows · city, temp_c, revenue, flags" />}
            after={
              <DataTable
                frame={clean}
                maxRows={6}
                dense
                caption={`${changedKeys.size} cells repaired`}
                styler={{ cellState: (r, c) => (changedKeys.has(`${r}|${c}`) ? "changed" : undefined) }}
              />
            }
          />
          <div className="mt-3">
            <Label>change ledger</Label>
            <div className="flex flex-wrap gap-1.5">
              {steps.length === 0 && (
                <span className="rounded-md border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10.5px] text-ink-3">
                  no steps active — toggle one above
                </span>
              )}
              {steps.map((s) => (
                <span
                  key={s.kind}
                  className={cn(
                    "rounded-md border px-2 py-0.5 font-mono text-[10.5px]",
                    s.changes > 0 ? "border-viz-6/50 bg-viz-6/15 text-ink" : "border-border-subtle bg-surface text-ink-3",
                  )}
                >
                  {CLEAN_STEP_META[s.kind].label}: {s.changes} cell{s.changes === 1 ? "" : "s"}
                </span>
              ))}
              <span className="rounded-md border border-viz-2/50 bg-viz-2/10 px-2 py-0.5 font-mono text-[10.5px] text-ink">
                total: {changedKeys.size}
              </span>
            </div>
          </div>
          {clip && (
            <div className="mt-3">
              <Callout>
                {clipBlind ? (
                  <p>
                    <strong>Clip is running blind.</strong> The sentinel/cast steps are off, so temp_c still contains
                    &ldquo;12.5&rdquo; strings and the −999 sentinel — the mean and std are computed from the few
                    surviving numbers only, and the bounds are so wide that <strong>{clip.changes} cells</strong> get
                    clipped. Turn on <em>sentinel values → NaN</em> and <em>cast to float</em> first.
                  </p>
                ) : (
                  <p>
                    After sentinel and cast, temp_c holds real floats; its mean and population std define the clip
                    bounds mean ± {k}·std. The 82.0 sensor spike is dragged back inside — currently{" "}
                    <strong>{clip.changes} cell{clip.changes === 1 ? "" : "s"} clipped</strong>. Notice how one big
                    outlier inflates std and nearly protects itself: lower k to clip harder.
                  </p>
                )}
              </Callout>
            </div>
          )}
          <div className="mt-3">
            <StatChips
              tone={TONE}
              items={[
                { label: "steps", value: `${steps.length} / 6` },
                { label: "cells changed", value: String(changedKeys.size) },
                { label: "revenue dtype", value: colOf(clean, "revenue")!.dtype },
                { label: "temp_c dtype", value: colOf(clean, "temp_c")!.dtype },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="ddof=0 on the clip line: the engine clips with population std, while pandas' .std() defaults to the sample divisor (n−1) — pass ddof=0 so real pandas reproduces the engine's bounds exactly."
      explanation={
        <>
          <p>
            Real tables arrive dirty in <strong>predictable ways</strong>: city names carry invisible whitespace and
            three spellings of the same city; revenue is text like &ldquo;1,200&rdquo; and &ldquo;$840.50&rdquo;;
            −999 and &ldquo;?&rdquo;/&ldquo;N/A&rdquo; are missing values in disguise; and one sensor spike (82°) wants
            to drag every average upward.
          </p>
          <p>
            Order matters, and the pipeline encodes it: normalise the city text, parse revenue into floats,{" "}
            <strong>then</strong> convert the sentinels to NaN, cast temp_c to numbers, and only <em>then</em> clip
            outliers — clipping needs honest numbers to compute an honest mean and std. The after-table&rsquo;s
            highlighted cells are exactly the {changedKeys.size} repairs, per step in the ledger.
          </p>
          <p>
            Watch the dtypes in the stat chips: revenue starts life as <span className="font-mono">object</span> and
            ends <span className="font-mono">{colOf(clean, "revenue")!.dtype}</span> — that flip is the difference
            between a column you can sum and one you cannot. And once city is stripped and lowered, London/london and
            PARIS/Paris collapse into matching pairs — the duplicates demo&rsquo;s subset trick would then collapse
            them into one row each.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 14 · reshaping — melt / pivot / transpose
// ---------------------------------------------------------------------------

// wide table derived from SALES: groupby("region")["units"].sum() and units × price
const WIDE: Frame = frameOf([
  { region: "east", units: 435, revenue: 4350 },
  { region: "west", units: 90, revenue: 1125 },
  { region: "north", units: 235, revenue: 3525 },
  { region: "south", units: 330, revenue: 2970 },
]);
const LONG = meltFrame(WIDE, ["region"], ["units", "revenue"], "metric", "value");

type ReshapeView = "melt" | "pivot" | "transpose";

export function ReshapingDemo() {
  const [view, setView] = useState<ReshapeView>("melt");
  const [meltedRows, setMeltedRows] = useState(4); // source rows already melted

  const valueCols = ["units", "revenue"];
  const pending = takeRows(WIDE, WIDE.index.map((_, r) => r).filter((r) => r >= meltedRows));
  const produced = takeRows(LONG, LONG.index.map((_, r) => r).filter((r) => r < meltedRows * valueCols.length));

  const pivTrace = pivotTable(LONG, "region", "metric", "value", "mean");
  const pivSortedRows = sortKeys(pivTrace.rowKeys, false);
  const pivDisplay = selectCols(
    takeRows(pivTrace.result, pivSortedRows.map((rk) => pivTrace.rowKeys.indexOf(rk))),
    sortKeys(pivTrace.colKeys, false),
  );
  const roundTrip = valueCols.every((cn) => {
    const ci = pivTrace.colKeys.indexOf(cn);
    return ci >= 0 && WIDE.index.every((_, r) => {
      const ri = pivTrace.rowKeys.indexOf(String(WIDE.index[r]));
      return ri >= 0 && pivTrace.result.columns[ci].values[ri] === colOf(WIDE, cn)!.values[r];
    });
  });
  const transposed = transposeFrame(WIDE);

  const code =
    view === "melt"
      ? `import pandas as pd

${pyDf(WIDE)}
long = pd.melt(df, id_vars=["region"], value_vars=["units", "revenue"], var_name="metric", value_name="value")
print(long)   # 4 rows × 2 value columns → 8 long rows`
      : view === "pivot"
        ? `import pandas as pd

${pyDf(WIDE)}
long = pd.melt(df, id_vars=["region"], value_vars=["units", "revenue"], var_name="metric", value_name="value")
wide = long.pivot(index="region", columns="metric", values="value")
print(wide)   # the exact round trip: every (region, metric) pair is unique`
        : `import pandas as pd

${pyDf(WIDE)}
print(df.T)   # transpose: rows become columns, columns become rows`;

  return (
    <DemoFrame
      lib="pandas"
      eyebrow="pandas · reshaping"
      title="Wide, long, and the round trip between them"
      subtitle="The wide table is the region-level groupby of the sales data. Melt it row by row into the long (tidy) shape, pivot it back losslessly, or transpose the whole grid."
      controls={
        <>
          <ChipsCtl
            label="view"
            value={view}
            options={[
              { value: "melt" as const, label: "melt — wide → long" },
              { value: "pivot" as const, label: "pivot — long → wide" },
              { value: "transpose" as const, label: "df.T" },
            ]}
            onChange={setView}
          />
          {view === "melt" && (
            <RangeCtl
              label="melt progress — source rows processed"
              value={meltedRows}
              min={0}
              max={4}
              onChange={setMeltedRows}
              format={(v) => `${v} of 4`}
              hint="Each wide row emits one long row per value column (units, revenue)."
            />
          )}
        </>
      }
      viz={
        <Stage>
          {view === "melt" && (
            <>
              <BeforeAfter
                beforeLabel="wide — rows yet to melt"
                afterLabel="long — melted so far"
                before={
                  <DataTable
                    frame={pending}
                    maxRows={6}
                    dense
                    caption={`${nRows(pending)} wide row${nRows(pending) === 1 ? "" : "s"} remaining`}
                    styler={{ rowTone: (r) => (meltedRows < 4 ? 4 : undefined) }}
                  />
                }
                after={
                  <DataTable
                    frame={produced}
                    maxRows={8}
                    dense
                    caption={`${nRows(produced)} long rows (${meltedRows} source rows × 2 metrics)`}
                    styler={{
                      cellState: (r, c) => (c === "metric" ? "key" : c === "value" ? "selected" : undefined),
                    }}
                  />
                }
              />
              <div className="mt-3">
                <Callout>
                  <p>
                    <span className="font-mono">pd.melt</span> keeps <strong>id_vars</strong> (region) as identity
                    columns and turns each <strong>value_var</strong> (units, revenue) into its own row — so{" "}
                    <span className="font-mono">{nRows(WIDE)} rows × {valueCols.length} value columns</span> become{" "}
                    <span className="font-mono">{nRows(WIDE) * valueCols.length} long rows</span>. Drag the slider: at{" "}
                    {meltedRows} of 4, the long side already holds {nRows(produced)} rows and the wide side is down to{" "}
                    {nRows(pending)}.
                  </p>
                </Callout>
              </div>
            </>
          )}
          {view === "pivot" && (
            <>
              <BeforeAfter
                beforeLabel="long — one observation per row"
                afterLabel="pivot(index=region, columns=metric)"
                before={
                  <DataTable
                    frame={LONG}
                    maxRows={8}
                    dense
                    caption={`${nRows(LONG)} rows × 3 columns`}
                    styler={{ cellState: (r, c) => (c === "metric" ? "key" : c === "value" ? "selected" : undefined) }}
                  />
                }
                after={
                  <DataTable
                    frame={pivDisplay}
                    maxRows={8}
                    dense
                    caption={`${nRows(pivDisplay)} regions × ${pivDisplay.columns.length} metrics`}
                  />
                }
              />
              <div className="mt-3">
                <StatChips
                  tone={TONE}
                  items={[
                    { label: "long rows", value: String(nRows(LONG)) },
                    { label: "wide rows", value: String(nRows(pivDisplay)) },
                    { label: "round trip lossless", value: roundTrip ? "yes — every value matches" : "no" },
                  ]}
                />
              </div>
              <div className="mt-3">
                <Callout>
                  <p>
                    <span className="font-mono">pivot</span> is melt run backwards: the metric column&rsquo;s distinct
                    values become the new column headers. Because every (region, metric) pair occurs exactly once, no
                    aggregation is needed and the round trip is <strong>{roundTrip ? "lossless" : "lossy"}</strong> —
                    compare each cell above with the wide table the melt demo started from.
                  </p>
                </Callout>
              </div>
            </>
          )}
          {view === "transpose" && (
            <>
              <BeforeAfter
                beforeLabel="df — regions as rows"
                afterLabel="df.T — metrics as rows"
                before={<DataTable frame={WIDE} maxRows={6} dense caption={`${nRows(WIDE)} rows × 3 columns`} />}
                after={
                  <DataTable
                    frame={transposed}
                    maxRows={6}
                    dense
                    caption={`${nRows(transposed)} rows × ${transposed.columns.length} columns`}
                    styler={{ rowTone: (r) => (r === 0 ? 4 : undefined) }}
                  />
                }
              />
              <div className="mt-3">
                <Callout>
                  <p>
                    <span className="font-mono">df.T</span> swaps the two axes completely: the 4 region labels become 4
                    columns, and the 3 column names become the 3 row labels. Because one row mixes text (region) with
                    numbers, the whole frame collapses to a single{" "}
                    <span className="font-mono">object</span> dtype — the transpose of a mixed table is for display, not
                    arithmetic.
                  </p>
                </Callout>
              </div>
            </>
          )}
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <strong>Wide</strong> is how humans read — one row per region, one column per metric — and this table is the
            region-level groupby of the sales data (east&rsquo;s units 435 = 120 + 140 + 55 + 120).{" "}
            <strong>Long</strong> (tidy) is how tools read: one observation per row, metric names as data. groupby,
            merge and plotting all prefer long.
          </p>
          <p>
            <span className="font-mono">melt</span> and <span className="font-mono">pivot</span> are inverses when each
            (id, variable) pair is unique; when pairs repeat, plain <span className="font-mono">pivot</span> refuses and
            you need <span className="font-mono">pivot_table</span> to aggregate them (the previous demo).{" "}
            <span className="font-mono">df.T</span> is different in kind — it does not reshape <em>records</em>, it just
            mirrors the grid.
          </p>
          <p>
            The working habit: keep data long while you compute, melt/pivot only at the edges — to join with a wide
            report, or to show a human a compact grid.
          </p>
        </>
      }
    />
  );
}
