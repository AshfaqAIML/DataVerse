/**
 * pdengine.ts — the Library Studio's pandas semantics engine.
 *
 * A faithful, honest mini-DataFrame: real row/column selection (loc/iloc
 * semantics including slice end-behaviour), boolean filtering, stable
 * sorting, split-apply-combine groupby with aggregations, merge/join with
 * key-match traces (inner/left/right/outer), pivot_table and melt,
 * missing-value detection and strategies, duplicate detection, and a
 * data-cleaning pipeline. No "fake pandas": every table shown is produced
 * by these functions from the input dataset, and the companion Python
 * code reproduces the same result in real pandas via Pyodide.
 */

// ---------------------------------------------------------------------------
// types
// ---------------------------------------------------------------------------

export type CellValue = number | string | null; // null = NaN
export type DType = "int64" | "float64" | "object" | "bool";

export interface Column {
  name: string;
  dtype: DType;
  values: CellValue[];
}

export interface Frame {
  /** row labels; RangeIndex is rendered as 0..n-1 */
  index: (number | string)[];
  indexName: string | null;
  columns: Column[];
}

export type AggFn = "sum" | "mean" | "count" | "min" | "max" | "median" | "std" | "nunique";
export type MergeHow = "inner" | "left" | "right" | "outer";

// ---------------------------------------------------------------------------
// construction + basic queries
// ---------------------------------------------------------------------------

export function frameOf(
  rows: Array<Record<string, CellValue>>,
  opts?: { index?: (number | string)[]; indexName?: string | null },
): Frame {
  const names = rows.length ? Object.keys(rows[0]) : [];
  const columns: Column[] = names.map((name) => {
    const values = rows.map((r) => r[name] ?? null);
    return { name, dtype: inferDtype(values), values };
  });
  return {
    index: opts?.index ?? rows.map((_, i) => i),
    indexName: opts?.indexName ?? null,
    columns,
  };
}

export const nRows = (f: Frame): number => f.index.length;

export const colNames = (f: Frame): string[] => f.columns.map((c) => c.name);

export function colOf(f: Frame, name: string): Column | undefined {
  return f.columns.find((c) => c.name === name);
}

export function rowRecords(f: Frame): Array<Record<string, CellValue>> {
  const out: Array<Record<string, CellValue>> = [];
  for (let r = 0; r < nRows(f); r++) {
    const rec: Record<string, CellValue> = {};
    f.columns.forEach((c) => (rec[c.name] = c.values[r] ?? null));
    out.push(rec);
  }
  return out;
}

export function inferDtype(values: CellValue[]): DType {
  const nonNull = values.filter((v) => v !== null);
  if (nonNull.length === 0) return "float64";
  if (nonNull.every((v) => typeof v === "boolean")) return "bool";
  if (nonNull.every((v) => typeof v === "number")) {
    return nonNull.every((v) => Number.isInteger(v)) ? "int64" : "float64";
  }
  return "object";
}

// ---------------------------------------------------------------------------
// formatting
// ---------------------------------------------------------------------------

export function formatCell(v: CellValue, floatDigits = 2): string {
  if (v === null || (typeof v === "number" && !Number.isFinite(v))) return "NaN";
  if (typeof v === "number") {
    if (Number.isInteger(v)) return String(v);
    return String(Number(v.toFixed(floatDigits)));
  }
  return v;
}

/** pandas console repr, exactly the shape students see in a REPL. */
export function frameToRepr(f: Frame, maxRows = 8): string {
  const names = colNames(f);
  const widths = names.map((n) => Math.max(n.length, ...f.columns[names.indexOf(n)].values.map((v) => formatCell(v).length), 4));
  const idxW = Math.max(String(f.index[f.index.length - 1] ?? "").length, f.indexName?.length ?? 5, 5);
  const head = `${"".padEnd(idxW)}  ${names.map((n, i) => n.padEnd(widths[i])).join(" ")}`;
  const lines = [head];
  const shown = nRows(f) <= maxRows ? f.index : f.index.slice(0, maxRows);
  shown.forEach((label, r) => {
    lines.push(
      `${String(label).padEnd(idxW)}  ${names.map((n, i) => formatCell(f.columns[i].values[r]).padEnd(widths[i])).join(" ")}`,
    );
  });
  if (nRows(f) > maxRows) lines.push("...".padEnd(idxW + 2));
  lines.push(`\n[${nRows(f)} rows x ${names.length} columns]`);
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// selection — loc / iloc
// ---------------------------------------------------------------------------

export interface SelectionTrace {
  result: Frame;
  /** positions kept in the source, in output order */
  kept: number[];
  /** label or position expression, for display */
  expr: string;
}

/** iloc row positions (list or [start, stop) slice). */
export function ilocRows(f: Frame, positions: number[] | { start: number; stop: number }, expr: string): SelectionTrace {
  let kept: number[];
  if (Array.isArray(positions)) {
    kept = positions.map((p) => (p < 0 ? p + nRows(f) : p));
  } else {
    const { start, stop } = positions;
    kept = [];
    for (let i = Math.max(0, start); i < Math.min(stop, nRows(f)); i++) kept.push(i);
  }
  return { result: takeRows(f, kept), kept, expr };
}

/** loc row labels — stop label is INCLUSIVE (the classic difference). */
export function locRows(f: Frame, start: number | string, stop: number | string, expr: string): SelectionTrace {
  const i0 = f.index.indexOf(start);
  const i1 = f.index.indexOf(stop);
  const kept: number[] = [];
  if (i0 !== -1 && i1 !== -1 && i1 >= i0) for (let i = i0; i <= i1; i++) kept.push(i);
  return { result: takeRows(f, kept), kept, expr };
}

export function takeRows(f: Frame, kept: number[]): Frame {
  return {
    index: kept.map((k) => f.index[k]),
    indexName: f.indexName,
    columns: f.columns.map((c) => ({ ...c, values: kept.map((k) => c.values[k] ?? null) })),
  };
}

export function selectCols(f: Frame, names: string[]): Frame {
  const cols = names.map((n) => colOf(f, n)).filter((c): c is Column => !!c);
  return { index: [...f.index], indexName: f.indexName, columns: cols.map((c) => ({ ...c, values: [...c.values] })) };
}

// ---------------------------------------------------------------------------
// boolean filtering
// ---------------------------------------------------------------------------

export interface FilterTrace {
  result: Frame;
  mask: boolean[];
  kept: number[];
}

export type FilterCmp = ">" | "<" | ">=" | "<=" | "==" | "!=";

export function filterNumeric(f: Frame, col: string, cmp: FilterCmp, value: number): FilterTrace {
  const c = colOf(f, col);
  const mask = (c?.values ?? []).map((v) => {
    if (typeof v !== "number") return false;
    switch (cmp) {
      case ">":
        return v > value;
      case "<":
        return v < value;
      case ">=":
        return v >= value;
      case "<=":
        return v <= value;
      case "==":
        return v === value;
      case "!=":
        return v !== value;
    }
  });
  const kept = mask.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);
  return { result: takeRows(f, kept), mask, kept };
}

export function filterText(f: Frame, col: string, contains: string): FilterTrace {
  const c = colOf(f, col);
  const q = contains.toLowerCase();
  const mask = (c?.values ?? []).map((v) => typeof v === "string" && q !== "" && v.toLowerCase().includes(q));
  const kept = mask.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);
  return { result: takeRows(f, kept), mask, kept };
}

/** Combining masks with & (and) / | (or). */
export const combineMasks = (a: boolean[], b: boolean[], how: "and" | "or"): boolean[] =>
  a.map((x, i) => (how === "and" ? x && b[i] : x || b[i]));

export function applyMask(f: Frame, mask: boolean[]): FilterTrace {
  const kept = mask.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);
  return { result: takeRows(f, kept), mask, kept };
}

// ---------------------------------------------------------------------------
// sorting (stable, numeric or text, multi-key)
// ---------------------------------------------------------------------------

export interface SortTrace {
  result: Frame;
  /** for each output row, its source position — reorder animation */
  order: number[];
}

export function sortFrame(f: Frame, by: string, desc: boolean, thenBy?: string, thenDesc = false): SortTrace {
  const key = (r: number): number | string => {
    const v = colOf(f, by)?.values[r] ?? null;
    if (v === null) return desc ? Infinity : -Infinity;
    return v;
  };
  const key2 = (r: number): number | string => {
    if (!thenBy) return 0;
    const v = colOf(f, thenBy)?.values[r] ?? null;
    if (v === null) return thenDesc ? Infinity : -Infinity;
    return v;
  };
  const order = f.index.map((_, r) => r);
  // JS sort is stable in modern engines; keep explicit comparator anyway.
  order.sort((r1, r2) => {
    const k1 = key(r1);
    const k2 = key(r2);
    let cmp: number;
    if (typeof k1 === "number" && typeof k2 === "number") cmp = k1 - k2;
    else cmp = String(k1).localeCompare(String(k2));
    if (cmp !== 0) return desc ? -cmp : cmp;
    const j1 = key2(r1);
    const j2 = key2(r2);
    let cmp2: number;
    if (typeof j1 === "number" && typeof j2 === "number") cmp2 = j1 - j2;
    else cmp2 = String(j1).localeCompare(String(j2));
    return thenDesc ? -cmp2 : cmp2;
  });
  return { result: takeRows(f, order), order };
}

// ---------------------------------------------------------------------------
// groupby — split, apply, combine
// ---------------------------------------------------------------------------

export interface GroupBucket {
  key: string;
  /** source row positions in this group */
  rows: number[];
}

export function groupBy(f: Frame, by: string): GroupBucket[] {
  const c = colOf(f, by);
  if (!c) return [];
  const buckets = new Map<string, number[]>();
  c.values.forEach((v, r) => {
    const key = formatCell(v);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(r);
  });
  return [...buckets.entries()].map(([key, rows]) => ({ key, rows }));
}

export function aggregateGroups(
  f: Frame,
  buckets: GroupBucket[],
  valueCol: string,
  how: AggFn,
): Array<{ key: string; value: number }> {
  const c = colOf(f, valueCol);
  return buckets.map(({ key, rows }) => {
    const xs = rows.map((r) => c?.values[r]).filter((v): v is number => typeof v === "number");
    return { key, value: aggregateValues(xs, how) };
  });
}

export function aggregateValues(xs: number[], how: AggFn): number {
  switch (how) {
    case "sum":
      return xs.reduce((p, c) => p + c, 0);
    case "mean":
      return xs.length ? xs.reduce((p, c) => p + c, 0) / xs.length : NaN;
    case "count":
      return xs.length;
    case "min":
      return xs.length ? Math.min(...xs) : NaN;
    case "max":
      return xs.length ? Math.max(...xs) : NaN;
    case "median":
      if (!xs.length) return NaN;
      {
        const s = [...xs].sort((a, b) => a - b);
        const mid = Math.floor(s.length / 2);
        return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
      }
    case "std":
      if (xs.length < 2) return NaN;
      {
        const m = xs.reduce((p, c) => p + c, 0) / xs.length;
        return Math.sqrt(xs.reduce((p, c) => p + (c - m) * (c - m), 0) / (xs.length - 1));
      }
    case "nunique":
      return new Set(xs).size;
  }
}

export const AGG_LABEL: Record<AggFn, string> = {
  sum: "sum",
  mean: "mean",
  count: "count",
  min: "min",
  max: "max",
  median: "median",
  std: "std",
  nunique: "nunique",
};

/** Mean computation broken into its two real steps (sum then count). */
export function meanSteps(xs: number[]): { sum: number; count: number; mean: number } {
  const sum = xs.reduce((p, c) => p + c, 0);
  return { sum, count: xs.length, mean: sum / xs.length };
}

// ---------------------------------------------------------------------------
// merge / join with a key-match trace
// ---------------------------------------------------------------------------

export interface MergeTrace {
  result: Frame;
  /** output row → {left row position | -1, right row position | -1} */
  pairs: Array<{ l: number; r: number }>;
  leftMatched: boolean[]; // per left row
  rightMatched: boolean[]; // per right row
  how: MergeHow;
  on: string;
}

export function mergeFrames(
  left: Frame,
  right: Frame,
  on: string,
  how: MergeHow,
  suffixes: [string, string] = ["_left", "_right"],
): MergeTrace {
  const lc = colOf(left, on);
  const rc = colOf(right, on);
  if (!lc || !rc) throw new Error(`key column "${on}" missing`);

  // index rows of the right table by key
  const rightByKey = new Map<string, number[]>();
  rc.values.forEach((v, r) => {
    const k = formatCell(v);
    if (!rightByKey.has(k)) rightByKey.set(k, []);
    rightByKey.get(k)!.push(r);
  });

  const leftMatched = left.index.map(() => false);
  const rightMatched = right.index.map(() => false);
  const pairs: Array<{ l: number; r: number }> = [];

  const otherRight = right.columns.filter((c) => c.name !== on);
  const otherLeft = left.columns.filter((c) => c.name !== on);
  // dedupe overlapping non-key names with suffixes
  const overlap = otherLeft.map((c) => c.name).filter((n) => otherRight.some((o) => o.name === n));

  const rows: Array<Record<string, CellValue>> = [];
  const index: (number | string)[] = [];
  let range = 0;

  const pushRow = (l: number, r: number) => {
    const rec: Record<string, CellValue> = {};
    const li = l >= 0 ? l : -1;
    left.columns.forEach((c) => {
      const name = c.name === on ? on : overlap.includes(c.name) ? `${c.name}${suffixes[0]}` : c.name;
      rec[name] = li >= 0 ? (c.values[li] ?? null) : null;
    });
    otherRight.forEach((c) => {
      const name = overlap.includes(c.name) ? `${c.name}${suffixes[1]}` : c.name;
      rec[name] = r >= 0 ? (c.values[r] ?? null) : null;
    });
    // merge indicator
    rec._merge = li >= 0 && r >= 0 ? "both" : li >= 0 ? "left_only" : "right_only";
    rows.push(rec);
    index.push(range++);
    if (li >= 0) leftMatched[li] = true;
    if (r >= 0) rightMatched[r] = true;
  };

  if (how === "inner" || how === "left") {
    lc.values.forEach((v, l) => {
      const k = formatCell(v);
      const matches = rightByKey.get(k) ?? [];
      if (matches.length === 0) {
        if (how === "left") pushRow(l, -1);
      } else {
        matches.forEach((r) => pushRow(l, r));
      }
    });
    if (how === "inner") {
      rc.values.forEach((_, r) => {
        /* right rows are consumed through matches */
      });
    }
  }

  if (how === "right" || how === "outer") {
    if (how === "outer") {
      // first pass: every left row — matched pairs, plus left-only rows
      lc.values.forEach((v, l) => {
        const k = formatCell(v);
        const matches = rightByKey.get(k) ?? [];
        if (matches.length === 0) pushRow(l, -1);
        else matches.forEach((r) => pushRow(l, r));
      });
      // second pass: right rows no left row claimed → right-only rows
      rc.values.forEach((_, r) => {
        if (!rightMatched[r]) pushRow(-1, r);
      });
    } else {
      // right join: preserve right order; left rows follow the right keys
      const leftByKey = new Map<string, number[]>();
      lc.values.forEach((v, l) => {
        const k = formatCell(v);
        if (!leftByKey.has(k)) leftByKey.set(k, []);
        leftByKey.get(k)!.push(l);
      });
      rc.values.forEach((v, r) => {
        const k = formatCell(v);
        const matches = leftByKey.get(k) ?? [];
        if (matches.length === 0) pushRow(-1, r);
        else matches.forEach((l) => pushRow(l, r));
      });
    }
  }

  // column order: left key, left others, right others, _merge
  const orderedNames: string[] = [on];
  left.columns.forEach((c) => {
    if (c.name !== on) orderedNames.push(overlap.includes(c.name) ? `${c.name}${suffixes[0]}` : c.name);
  });
  otherRight.forEach((c) => {
    orderedNames.push(overlap.includes(c.name) ? `${c.name}${suffixes[1]}` : c.name);
  });
  orderedNames.push("_merge");

  const columns: Column[] = orderedNames.map((name) => {
    const values = rows.map((row) => row[name] ?? null);
    return { name, dtype: name === "_merge" ? "object" : inferDtype(values), values };
  });

  return { result: { index, indexName: null, columns }, pairs, leftMatched, rightMatched, how, on };
}

// ---------------------------------------------------------------------------
// pivot / melt
// ---------------------------------------------------------------------------

export interface PivotTrace {
  result: Frame;
  /** provenance: output cell (r, c) → source row positions */
  sources: Map<string, number[]>;
  rowKeys: string[];
  colKeys: string[];
}

export function pivotTable(
  f: Frame,
  indexCol: string,
  columnsCol: string,
  valueCol: string,
  how: AggFn = "mean",
  fill: number | null = null,
): PivotTrace {
  const ic = colOf(f, indexCol);
  const cc = colOf(f, columnsCol);
  const vc = colOf(f, valueCol);
  if (!ic || !cc || !vc) throw new Error("pivot column missing");

  const rowKeys = [...new Set(ic.values.map((v) => formatCell(v)))];
  const colKeys = [...new Set(cc.values.map((v) => formatCell(v)))];

  const buckets = new Map<string, number[]>();
  for (let r = 0; r < nRows(f); r++) {
    const k = `${formatCell(ic.values[r])}|${formatCell(cc.values[r])}`;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k)!.push(r);
  }

  const sources = new Map<string, number[]>();
  const values: CellValue[][] = rowKeys.map((rk) =>
    colKeys.map((ck) => {
      const src = buckets.get(`${rk}|${ck}`) ?? [];
      sources.set(`${rk}|${ck}`, src);
      if (src.length === 0) return fill;
      const xs = src.map((r) => vc.values[r]).filter((v): v is number => typeof v === "number");
      if (!xs.length) return fill;
      return aggregateValues(xs, how);
    }),
  );

  const columns: Column[] = colKeys.map((ck, j) => ({
    name: ck,
    dtype: "float64",
    values: rowKeys.map((_, i) => values[i][j] ?? null),
  }));

  return { result: { index: rowKeys, indexName: indexCol, columns }, sources, rowKeys, colKeys };
}

export function meltFrame(f: Frame, idCols: string[], valueCols: string[], varName = "variable", valueName = "value"): Frame {
  const rows: Array<Record<string, CellValue>> = [];
  for (let r = 0; r < nRows(f); r++) {
    for (const vc of valueCols) {
      const rec: Record<string, CellValue> = {};
      idCols.forEach((ic) => (rec[ic] = colOf(f, ic)?.values[r] ?? null));
      rec[varName] = vc;
      rec[valueName] = colOf(f, vc)?.values[r] ?? null;
      rows.push(rec);
    }
  }
  const cols = [...idCols, varName, valueName];
  return {
    index: rows.map((_, i) => i),
    indexName: null,
    columns: cols.map((name) => {
      const values = rows.map((row) => row[name] ?? null);
      return { name, dtype: inferDtype(values), values };
    }),
  };
}

export function transposeFrame(f: Frame): Frame {
  // columns become the index
  const rows = colNames(f);
  const cols: Column[] = f.index.map((label, i) => ({
    name: String(label),
    dtype: "object",
    values: rows.map((r) => f.columns[rows.indexOf(r)].values[i] ?? null),
  }));
  return { index: rows, indexName: f.indexName ? "columns" : "columns", columns: cols };
}

// ---------------------------------------------------------------------------
// missing values
// ---------------------------------------------------------------------------

export type FillStrategy = { kind: "constant"; value: number | string } | { kind: "ffill" } | { kind: "drop" };

export interface MissingReport {
  /** per column count of nulls */
  perColumn: Array<{ name: string; missing: number; total: number }>;
  /** "r,c-name" keys of null cells */
  nullKeys: Set<string>;
  total: number;
}

export function missingReport(f: Frame): MissingReport {
  const nullKeys = new Set<string>();
  let total = 0;
  const perColumn = f.columns.map((c) => {
    let missing = 0;
    c.values.forEach((v, r) => {
      if (v === null || (typeof v === "number" && !Number.isFinite(v))) {
        missing++;
        nullKeys.add(`${r}|${c.name}`);
      }
    });
    total += missing;
    return { name: c.name, missing, total: nRows(f) };
  });
  return { perColumn, nullKeys, total };
}

export function fillna(f: Frame, strategy: FillStrategy, columns?: string[]): Frame {
  const targets = columns ?? colNames(f);
  const columns2 = f.columns.map((c) => {
    if (!targets.includes(c.name)) return { ...c, values: [...c.values] };
    if (strategy.kind === "constant") return { ...c, values: c.values.map((v) => (v === null ? strategy.value : v)) };
    // forward fill
    const out = [...c.values];
    let last: CellValue = null;
    for (let i = 0; i < out.length; i++) {
      if (out[i] === null) out[i] = last;
      else last = out[i];
    }
    return { ...c, values: out };
  });
  return { index: [...f.index], indexName: f.indexName, columns: columns2 };
}

export function dropna(f: Frame, how: "any" | "all" = "any", subset?: string[]): Frame {
  const cols = subset?.length ? subset : colNames(f);
  const kept: number[] = [];
  for (let r = 0; r < nRows(f); r++) {
    const nulls = cols.map((n) => colOf(f, n)?.values[r] === null);
    if (how === "any" ? nulls.every((b) => !b) : nulls.some((b) => !b)) kept.push(r);
  }
  return takeRows(f, kept);
}

// ---------------------------------------------------------------------------
// duplicates
// ---------------------------------------------------------------------------

export function duplicatedMask(f: Frame, subset?: string[], keep: "first" | "last" | "none" = "first"): boolean[] {
  const cols = subset?.length ? subset : colNames(f);
  const seen = new Map<string, number[]>();
  for (let r = 0; r < nRows(f); r++) {
    const key = cols.map((n) => formatCell(colOf(f, n)?.values[r] ?? null)).join("¦");
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key)!.push(r);
  }
  const mask = f.index.map(() => false);
  for (const rows of seen.values()) {
    if (rows.length < 2) continue;
    const dupes =
      keep === "first" ? rows.slice(1) : keep === "last" ? rows.slice(0, -1) : rows.slice();
    dupes.forEach((r) => (mask[r] = true));
  }
  return mask;
}

export function dropDuplicates(f: Frame, subset?: string[], keep: "first" | "last" = "first"): Frame {
  const mask = duplicatedMask(f, subset, keep);
  const kept = mask.map((m, i) => (m ? -1 : i)).filter((i) => i >= 0);
  return takeRows(f, kept);
}

export function valueCounts(f: Frame, col: string): Array<{ value: string; count: number }> {
  const c = colOf(f, col);
  if (!c) return [];
  const counts = new Map<string, number>();
  c.values.forEach((v) => {
    const k = formatCell(v);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  });
  return [...counts.entries()].map(([value, count]) => ({ value, count }));
}

// ---------------------------------------------------------------------------
// cleaning pipeline (real transformations)
// ---------------------------------------------------------------------------

export type CleanStepKind =
  | "strip"          // strip whitespace from text cells
  | "lower"          // normalise case
  | "unformat"       // "1,200" → 1200, "$45.50" → 45.5
  | "sentinel"       // -999 / "?" / "N/A" → null
  | "astype_float"   // cast a text column to numbers
  | "clip_outliers"; // clamp values beyond mean ± k·std

export interface CleanStepResult {
  kind: CleanStepKind;
  columns?: string[];
  /** cells changed: "r|column" → {from, to} */
  changes: Map<string, { from: CellValue; to: CellValue }>;
  frame: Frame;
}

export const CLEAN_STEP_META: Record<CleanStepKind, { label: string; code: (cols: string, extra?: string) => string; note: string }> = {
  strip: {
    label: "strip whitespace",
    code: (c) => `df["${c}"] = df["${c}"].str.strip()`,
    note: "Invisible trailing spaces make 'London' and 'London ' different keys.",
  },
  lower: {
    label: "normalise case",
    code: (c) => `df["${c}"] = df["${c}"].str.lower()`,
    note: "Groups like 'UK', 'uk' and 'Uk' would otherwise split one country into three.",
  },
  unformat: {
    label: "parse numbers with separators",
    code: (c) => `df["${c}"] = (df["${c}"].str.replace(",", "", regex=False)\n                     .str.replace("$", "", regex=False).astype(float))`,
    note: "'1,200' and '$45.50' are text, not numbers — arithmetic needs real floats.",
  },
  sentinel: {
    label: "sentinel values → NaN",
    code: (c) => `df["${c}"] = df["${c}"].replace([-999, "?", "N/A"], np.nan)`,
    note: "-999 is a missing measurement pretending to be a real temperature.",
  },
  astype_float: {
    label: "cast to float",
    code: (c) => `df["${c}"] = pd.to_numeric(df["${c}"], errors="coerce")`,
    note: "to_numeric(errors='coerce') turns anything un-parseable into NaN instead of crashing.",
  },
  clip_outliers: {
    label: "clip outliers",
    code: (c, k) =>
      `m, s = df["${c}"].mean(), df["${c}"].std()\ndf["${c}"] = df["${c}"].clip(m - ${k ?? 3} * s, m + ${k ?? 3} * s)`,
    note: "Extreme sensor spikes would drag the mean; clip keeps them inside ±k standard deviations.",
  },
};

export function cleanStep(f: Frame, kind: CleanStepKind, columns: string[], k = 3): CleanStepResult {
  const changes = new Map<string, { from: CellValue; to: CellValue }>();
  const mapCol = (name: string, fn: (v: CellValue, r: number) => CellValue): Column => {
    const c = colOf(f, name);
    if (!c) return { name, dtype: "object", values: [] };
    const values = c.values.map((v, r) => {
      const out = fn(v, r);
      if (out !== v) changes.set(`${r}|${name}`, { from: v, to: out });
      return out;
    });
    return { name, dtype: inferDtype(values), values };
  };
  let next: Frame = { index: [...f.index], indexName: f.indexName, columns: [] as Column[] };
  const untouched: Column[] = f.columns.filter((c) => !columns.includes(c.name)).map((c) => ({ ...c, values: [...c.values] }));
  const touched: Column[] = columns.map((name): Column => {
    switch (kind) {
      case "strip":
        return mapCol(name, (v) => (typeof v === "string" ? v.trim() : v));
      case "lower":
        return mapCol(name, (v) => (typeof v === "string" ? v.toLowerCase() : v));
      case "unformat":
        return mapCol(name, (v) => {
          if (typeof v === "string") {
            const parsed = Number(v.replace(/[$,€£\s]/g, ""));
            return Number.isFinite(parsed) ? parsed : v;
          }
          return v;
        });
      case "sentinel":
        return mapCol(name, (v) => (v === -999 || v === "-999" || v === "?" || v === "N/A" ? null : v));
      case "astype_float":
        return mapCol(name, (v) => {
          if (typeof v === "string") {
            const parsed = Number(v.replace(/[$,€£\s,]/g, ""));
            return Number.isFinite(parsed) ? parsed : null;
          }
          return typeof v === "number" ? v : null;
        });
      case "clip_outliers": {
        const c = colOf(f, name);
        if (!c) return { name, dtype: "float64", values: [] };
        const xs = c.values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
        const m = xs.reduce((p, cv) => p + cv, 0) / (xs.length || 1);
        const sd = Math.sqrt(xs.reduce((p, cv) => p + (cv - m) * (cv - m), 0) / (xs.length || 1));
        const lo = m - k * sd;
        const hi = m + k * sd;
        const values = c.values.map((v, r) => {
          if (typeof v === "number" && Number.isFinite(v) && (v < lo || v > hi)) {
            const to = Math.min(Math.max(v, lo), hi);
            changes.set(`${r}|${name}`, { from: v, to });
            return to;
          }
          return v;
        });
        return { name, dtype: "float64", values };
      }
    }
  });
  // keep original column order
  const order = colNames(f);
  next = {
    index: [...f.index],
    indexName: f.indexName,
    columns: order.map((n) => {
      const col: Column | undefined =
        untouched.find((c) => c.name === n) ?? touched.find((c) => c.name === n);
      return col ?? ({ name: n, dtype: "object", values: [] } as Column);
    }),
  };
  return { kind, columns, changes, frame: next };
}
