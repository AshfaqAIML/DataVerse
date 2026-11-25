"use client";

/**
 * libviz/numpy-demos.tsx — twelve interactive NumPy visualisers.
 *
 * Every grid, number and verdict on screen is computed by
 * src/lib/libviz/npengine.ts from the live parameters; the Python panels
 * re-run the identical operation in real NumPy (Pyodide) so students can
 * connect code to result and cross-check the two engines.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Layers, MousePointerClick, Repeat } from "lucide-react";
import {
  arange,
  broadcastOp,
  broadcastShapes,
  compare,
  fancyIndex,
  booleanMask,
  flatIndex,
  formatArray,
  formatScalar,
  formatShape,
  fromNested,
  indexAt,
  linspace,
  matmul,
  reduceAxis,
  reshape,
  reshapeTrace,
  shapedArange,
  shapeSize,
  sliceNd,
  stridesOf,
  unaryMap,
  unravel,
  vectorizedLanes,
  type BinaryOp,
  type NdArray,
  type ReduceOp,
  type SlicePart,
  type UnaryFn,
} from "@/lib/libviz/npengine";
import {
  ArrayGrid,
  BeforeAfter,
  ChipsCtl,
  ConsoleOut,
  DemoFrame,
  RangeCtl,
  SelectCtl,
  Stage,
  StatChips,
  ToggleCtl,
  type CellVisual,
} from "./shared";
import { cn } from "@/lib/utils";

// shared helpers -----------------------------------------------------------

function pyList(xs: number[]): string {
  return `[${xs.map((v) => (Number.isInteger(v) ? v : v.toFixed(2))).join(", ")}]`;
}

const ATTRS = (a: NdArray) => [
  { label: "shape", value: formatShape(a.shape) },
  { label: "ndim", value: String(a.shape.length) },
  { label: "size", value: String(a.data.length) },
  { label: "dtype", value: a.data.every((v) => Number.isInteger(v)) ? "int64" : "float64" },
];

// ---------------------------------------------------------------------------
// 1 · one-dimensional arrays
// ---------------------------------------------------------------------------

export function ArraysOneDimensionalDemo() {
  const [n, setN] = useState(8);
  const [start, setStart] = useState(3);
  const [step, setStep] = useState(2);
  const [asFloat, setAsFloat] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const a = useMemo(() => {
    const base = arange(n, start, step);
    return asFloat ? { ...base, data: base.data.map((v) => Number((v / 10).toFixed(2))) } : base;
  }, [n, start, step, asFloat]);

  const code = `import numpy as np

a = np.arange(${start}, ${start + n * step}, ${step})${asFloat ? " / 10" : ""}
print(a)
print("shape:", a.shape, "ndim:", a.ndim, "size:", a.size, "dtype:", a.dtype)`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · one-dimensional arrays"
      title="A 1-D array is a strip of memory"
      subtitle="One axis, a fixed dtype, and a value at every position from 0 to size-1. Hover a cell to see its index; click to pin it."
      controls={
        <>
          <RangeCtl label="number of elements" value={n} min={4} max={12} onChange={setN} />
          <RangeCtl label="start value" value={start} min={0} max={10} onChange={setStart} />
          <RangeCtl label="step" value={step} min={1} max={5} onChange={setStep} />
          <ToggleCtl label="float64 instead of int64" value={asFloat} onChange={setAsFloat} hint="Divide by 10 so the dtype changes — NumPy has one dtype for the whole array." />
        </>
      }
      viz={
        <Stage>
          <ArrayGrid
            arr={a}
            cellPx={46}
            ariaLabel="one dimensional array"
            cellState={(flat) => (hover === flat ? { selected: true } : undefined)}
            onCell={(flat) => setHover(hover === flat ? null : flat)}
          />
          <div className="mt-4 space-y-3">
            <StatChips items={ATTRS(a)} tone="var(--dv-viz-5)" />
            {hover !== null && (
              <div className="rounded-lg border border-viz-5/40 bg-viz-5/10 px-3 py-2 font-mono text-[12px] text-ink">
                a[{hover}] = {formatScalar(a.data[hover])} — and from the right: a[{hover - n}] ={" "}
                {formatScalar(a.data[hover - n < 0 ? hover - n + n : hover - n])}
              </div>
            )}
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            A 1-D array has <strong>one axis</strong> (<span className="font-mono">ndim = 1</span>). The shape is a
            one-number tuple, <span className="font-mono">(n,)</span> — note the trailing comma in Python, which is
            what makes it a tuple at all.
          </p>
          <p>
            Unlike a Python list, every element shares one <strong>dtype</strong>, so NumPy can store the strip as one
            contiguous block of memory and jump straight to index <span className="font-mono">i</span> — no walking
            the list, no type checks per element.
          </p>
          <p>Negative indices count from the end: <span className="font-mono">a[-1]</span> is always the last element.</p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 2 · two-dimensional arrays
// ---------------------------------------------------------------------------

export function ArraysTwoDimensionalDemo() {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [showFlat, setShowFlat] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const a = useMemo(() => shapedArange([rows, cols]), [rows, cols]);
  const strides = stridesOf([rows, cols]);
  const hoverIdx = hover !== null ? unravel(hover, [rows, cols]) : null;

  const code = `import numpy as np

a = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
print(a)
print("shape:", a.shape, "strides:", a.strides)  # bytes: ${strides.map((s) => (s === 1 ? 8 : s * 8)).join(", ")}`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · two-dimensional arrays"
      title="Rows, columns and the flat memory underneath"
      subtitle="A 2-D array is still one strip of memory — the shape just says how to fold it. Click any cell to see its full identity."
      controls={
        <>
          <RangeCtl label="rows (axis 0)" value={rows} min={2} max={6} onChange={setRows} />
          <RangeCtl label="columns (axis 1)" value={cols} min={2} max={8} onChange={setCols} />
          <ToggleCtl label="show flat indices" value={showFlat} onChange={setShowFlat} hint="The row-major position of every cell in the underlying memory strip." />
        </>
      }
      viz={
        <Stage>
          <div className="mb-3 flex gap-2 text-[10.5px] font-semibold">
            <span className="rounded-md bg-viz-5/15 px-2 py-0.5 text-ink-2">axis 0 ↓ rows</span>
            <span className="rounded-md bg-viz-9/15 px-2 py-0.5 text-ink-2">axis 1 → columns</span>
          </div>
          <ArrayGrid
            arr={a}
            showFlat={showFlat}
            cellPx={44}
            ariaLabel="two dimensional array"
            cellState={(flat) =>
              hover === flat
                ? { selected: true, tone: 4 }
                : hoverIdx && (hoverIdx[0] === unravel(flat, [rows, cols])[0] || hoverIdx[1] === unravel(flat, [rows, cols])[1])
                  ? { tone: 4, dimmed: false }
                  : hoverIdx
                    ? { dimmed: true }
                    : undefined
            }
            onCell={(flat) => setHover(hover === flat ? null : flat)}
          />
          <div className="mt-4 space-y-3">
            <StatChips items={ATTRS(a)} tone="var(--dv-viz-5)" />
            {hoverIdx && (
              <div className="rounded-lg border border-viz-5/40 bg-viz-5/10 px-3 py-2 font-mono text-[12px] text-ink">
                a[{hoverIdx.join(", ")}] = {a.data[hover!]} · flat index {hover} · a.strides tells NumPy:{" "}
                {hoverIdx[0]} × {strides[0]} + {hoverIdx[1]} × {strides[1]} = {hover} elements in
              </div>
            )}
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            Two axes: <strong>axis 0 runs down the rows</strong>, axis 1 runs across the columns. The address{" "}
            <span className="font-mono">a[i, j]</span> resolves through the <strong>strides</strong> — how many
            elements to skip per step of each axis.
          </p>
          <p>
            The same memory can be read as a matrix only because the shape says so: <span className="font-mono">a[1, 2]</span>{" "}
            is just flat position <span className="font-mono">1×{cols} + 2</span>. Turn on the flat-index overlay and
            count along the row — that row-major order is what <span className="font-mono">reshape</span> and{" "}
            <span className="font-mono">ravel</span> rely on.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 3 · three-dimensional arrays
// ---------------------------------------------------------------------------

export function ArraysThreeDimensionalDemo() {
  const [d0, setD0] = useState(3);
  const [d1, setD1] = useState(3);
  const [d2, setD2] = useState(4);
  const [layer, setLayer] = useState(0);
  const [mode, setMode] = useState<"layers" | "slice">("layers");

  const a = useMemo(() => shapedArange([d0, d1, d2]), [d0, d1, d2]);
  const sliceArr = useMemo(() => {
    const inner = a.data.slice(layer * d1 * d2, (layer + 1) * d1 * d2);
    return { data: inner, shape: [d1, d2] };
  }, [a, layer, d1, d2]);

  const code = `import numpy as np

a = np.arange(1, ${d0 * d1 * d2 + 1}).reshape(${d0}, ${d1}, ${d2})
print(a.shape)          # (${d0}, ${d1}, ${d2})
print(a[${layer}])      # one 2-D slice: shape (${d1}, ${d2})
print(a[${layer}, 1, 2])  # a single scalar`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · three-dimensional arrays"
      title="A 3-D array is a stack of 2-D slices"
      subtitle="Three axes: a[l, i, j] — layer, row, column. Fix one index and the result drops a dimension."
      controls={
        <>
          <RangeCtl label="axis 0 — layers" value={d0} min={2} max={4} onChange={(v) => { setD0(v); setLayer(0); }} />
          <RangeCtl label="axis 1 — rows per layer" value={d1} min={2} max={4} onChange={setD1} />
          <RangeCtl label="axis 2 — columns" value={d2} min={2} max={6} onChange={setD2} />
          <ChipsCtl
            label="view"
            value={mode}
            options={[
              { value: "layers", label: "all layers" },
              { value: "slice", label: "a[l] slice" },
            ]}
            onChange={setMode}
          />
          {mode === "slice" && (
            <RangeCtl label="l — which layer" value={layer} min={0} max={d0 - 1} onChange={setLayer} />
          )}
        </>
      }
      viz={
        <Stage>
          {mode === "layers" ? (
            <ArrayGrid
              arr={a}
              cellPx={38}
              cellState={(flat) => (Math.floor(flat / (d1 * d2)) === layer ? { tone: 4 } : { dimmed: true })}
              layerLabel={(l) => `a[${l}]  ·  shape (${d1}, ${d2})`}
              ariaLabel="three dimensional array"
            />
          ) : (
            <div className="space-y-3">
              <p className="font-mono text-[12px] text-ink-2">
                a[{layer}] has shape ({d1}, {d2}) — one axis was consumed:
              </p>
              <ArrayGrid arr={sliceArr} cellPx={44} cellState={() => ({ tone: 4 })} ariaLabel={`slice ${layer}`} />
              <p className="font-mono text-[12px] text-ink-2">
                a[{layer}, 1, 2] = {indexAt(a, [layer, 1, 2])} — two more indices consumed, a scalar is left.
              </p>
            </div>
          )}
          <div className="mt-4">
            <StatChips items={ATTRS(a)} tone="var(--dv-viz-5)" />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            Indexing one axis at a time <strong>peels dimensions off</strong>: <span className="font-mono">a[l]</span> is
            2-D, <span className="font-mono">a[l, i]</span> is 1-D, and <span className="font-mono">a[l, i, j]</span> is
            a plain number. Slices like <span className="font-mono">a[l]</span> keep the remaining axes intact.
          </p>
          <p>
            Under the hood it is still one flat strip: layer <em>l</em> simply owns the block of flat positions{" "}
            <span className="font-mono">
              {layer * d1 * d2} … {(layer + 1) * d1 * d2 - 1}
            </span>{" "}
            here.
          </p>
          <p>
            Real 3-D data looks exactly like this: a stack of grayscale images (image, row, column), or a batch of
            coloured ones (batch, height, width).
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 4 · array shapes
// ---------------------------------------------------------------------------

const SHAPE_CHOICES = [
  [24],
  [2, 12],
  [3, 8],
  [4, 6],
  [6, 4],
  [2, 3, 4],
  [2, 2, 6],
  [2, 2, 2, 3],
];

export function ArrayShapesDemo() {
  const [si, setSi] = useState(4);
  const shape = SHAPE_CHOICES[si];
  const a = useMemo(() => shapedArange(shape), [shape]);
  const strides = stridesOf(shape);
  const sameSize = shapeSize(shape) === 24;

  const code = `import numpy as np

a = np.arange(1, 25)
b = a.reshape(${shape.join(", ")})   # same 24 values, folded differently
print(b.shape)      # ${formatShape(shape)}
print(b.ndim)       # ${shape.length}
print(b.size)       # ${sameSize ? 24 : "?"}
print(b.strides)    # ${strides.map((s) => s * 8).join(", ")} bytes`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · shapes"
      title="One strip of 24 values, many legal shapes"
      subtitle="reshape never moves data — it re-describes the same memory. Every shape below holds exactly 24 elements."
      controls={
        <ChipsCtl
          label="target shape"
          value={si}
          options={SHAPE_CHOICES.map((s, i) => ({ value: i, label: formatShape(s) }))}
          onChange={setSi}
        />
      }
      viz={
        <Stage>
          <p className="mb-3 font-mono text-[11.5px] text-ink-3">np.arange(1, 25) — the flat source strip</p>
          <ArrayGrid arr={shapedArange([24])} cellPx={34} cellState={() => ({ tone: 3 })} ariaLabel="flat source" />
          <div className="my-4 flex items-center gap-2 text-[11px] text-ink-3">
            <span className="font-mono">.reshape({shape.join(", ")})</span>
            <span className="h-px flex-1 border-t border-dashed border-border-subtle" />
          </div>
          <ArrayGrid
            arr={a}
            cellPx={38}
            cellState={() => ({ tone: 4 })}
            layerLabel={(l) => `b[${l}]`}
            ariaLabel={`reshaped to ${formatShape(shape)}`}
          />
          <div className="mt-4 space-y-3">
            <StatChips items={ATTRS(a)} tone="var(--dv-viz-5)" />
            <StatChips
              items={[{ label: "strides (elements)", value: strides.join(", ") }, { label: "rank", value: String(shape.length) }]}
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <strong>size</strong> is the number of elements; <strong>shape</strong> is how they are folded;{" "}
            <strong>ndim</strong> (the rank) is how many numbers the shape has. The invariant:{" "}
            <span className="font-mono">prod(shape) = size</span> — always 24 here, which is why every reshape below is
            legal and <span className="font-mono">reshape(-1)</span> can ask NumPy to work the missing dimension out.
          </p>
          <p>
            <strong>Strides</strong> record how far to jump per axis: <span className="font-mono">
              {strides.join(", ")}
            </span>{" "}
            elements here. Notice how only the shape and strides change — the values, and their flat order, stay put.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 5 · dimensions & axes
// ---------------------------------------------------------------------------

export function DimensionsDemo() {
  const [axis, setAxis] = useState<0 | 1 | 2>(0);
  const [fix, setFix] = useState(1);
  const shape = [3, 3, 4];
  const a = useMemo(() => shapedArange(shape), []);

  const sliceShape = shape.filter((_, i) => i !== axis);
  const sliceArr: NdArray = useMemo(() => {
    // fix index `fix` along `axis`
    const data: number[] = [];
    for (let l = 0; l < 3; l++)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 4; j++) {
          const idx = [l, i, j];
          if (idx[axis] === fix) data.push(indexAt(a, idx));
        }
    return { data, shape: sliceShape };
  }, [axis, fix, a]);

  const highlight = (flat: number): CellVisual => {
    const idx = unravel(flat, shape);
    return idx[axis] === fix ? { tone: axis === 0 ? 4 : axis === 1 ? 2 : 1, selected: idx.every((v, i) => i === axis || v === fix) } : { dimmed: true };
  };

  const code = `import numpy as np

a = np.arange(1, 37).reshape(3, 3, 4)
print(a.shape)                 # (3, 3, 4) — axes 0, 1, 2
b = np.take(a, ${fix}, axis=${axis})
print(b.shape)                 # ${formatShape(sliceShape)} — axis ${axis} consumed
print(a.sum(axis=${axis}).shape)  # reductions collapse axis ${axis} the same way`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · dimensions"
      title="Axes: which dimension an index belongs to"
      subtitle="Fix an index along one axis and the array loses exactly that dimension. Aggregations like sum(axis=…) collapse the same axis."
      controls={
        <>
          <ChipsCtl
            label="axis"
            value={axis}
            options={[
              { value: 0 as const, label: "axis 0 — layers" },
              { value: 1 as const, label: "axis 1 — rows" },
              { value: 2 as const, label: "axis 2 — columns" },
            ]}
            onChange={setAxis}
          />
          <RangeCtl label={`index along axis ${axis}`} value={fix} min={0} max={shape[axis] - 1} onChange={setFix} />
        </>
      }
      viz={
        <Stage>
          <ArrayGrid
            arr={a}
            cellPx={36}
            cellState={highlight}
            layerLabel={(l) => `a[${l}]`}
            ariaLabel="three dimensional array with one axis highlighted"
          />
          <div className="mt-4 rounded-lg border border-border-subtle bg-surface px-3 py-2.5 font-mono text-[12px] text-ink-2">
            a take index {fix} along axis {axis} → shape {formatShape(sliceShape)}
            <span className="ml-2 text-ink-3">(ndim {3} → {sliceShape.length})</span>
          </div>
          <div className="mt-3">
            <ArrayGrid arr={sliceArr} cellPx={36} cellState={() => ({ tone: 4 })} ariaLabel="slice along fixed axis" />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            "Dimension" has two meanings in NumPy — the <strong>number of axes</strong> (ndim) and the{" "}
            <strong>length of one axis</strong> (shape[i]). An index positions you along one axis; slicing or indexing
            an axis removes it from the result.
          </p>
          <p>
            The same idea powers reductions: <span className="font-mono">a.sum(axis={axis})</span> collapses axis{" "}
            {axis}, leaving shape {formatShape(shape.filter((_, i) => i !== axis))}. The axis number counts from the
            outside in: 0 = layers, 1 = rows within a layer, 2 = columns within a row.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 6 · indexing
// ---------------------------------------------------------------------------

export function IndexingDemo() {
  const [mode, setMode] = useState<"basic" | "negative" | "fancy" | "boolean">("basic");
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(5);
  const [pick, setPick] = useState(6);
  const a = useMemo(() => shapedArange([rows, cols]), [rows, cols]);
  const [r, c] = unravel(pick, [rows, cols]);

  const fancyList = useMemo(() => [0, 2, rows - 1].filter((v) => v >= 0 && v < rows), [rows]);
  const fancy = useMemo(() => fancyIndex(a, fancyList), [a, fancyList]);
  const mask = useMemo(() => a.data.map((v) => v % 2 === 0), [a]);
  const masked = useMemo(() => booleanMask(a, mask), [a, mask]);

  const cellState = (flat: number, idx: number[]): CellVisual => {
    if (mode === "basic" || mode === "negative") {
      return flat === pick ? { selected: true, tone: 4 } : idx[0] === r || idx[1] === c ? { tone: 4, dimmed: true } : { dimmed: true };
    }
    if (mode === "fancy") return fancyList.includes(idx[0]) ? { tone: 2 } : { dimmed: true };
    return mask[flat] ? { tone: 1 } : { dimmed: true };
  };

  const code =
    mode === "fancy"
      ? `import numpy as np

a = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
rows_wanted = [${fancyList.join(", ")}]
print(a[rows_wanted])        # fancy indexing: a *list* of row numbers
print(a[[${fancyList.join(", ")}], 1])  # lists on both axes → scattered cells`
      : mode === "boolean"
        ? `import numpy as np

a = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
mask = a % 2 == 0            # a boolean array, same shape as a
print(mask.sum(), "even values")
print(a[mask])               # boolean mask: keep only True cells`
        : `import numpy as np

a = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
print(a[${r}, ${c}])          # row ${r}, column ${c} → a scalar
print(a[${r - rows}, ${c - cols}])  # same cell, negative indices (from the end)`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · indexing"
      title="Four ways to point at elements"
      subtitle="Basic a[i, j], negative counting from the end, fancy index lists, and boolean masks — all real selections with real results."
      controls={
        <>
          <ChipsCtl
            label="indexing style"
            value={mode}
            options={[
              { value: "basic" as const, label: "a[i, j]" },
              { value: "negative" as const, label: "a[-i, -j]" },
              { value: "fancy" as const, label: "a[[…]]" },
              { value: "boolean" as const, label: "a[mask]" },
            ]}
            onChange={setMode}
          />
          {(mode === "basic" || mode === "negative") && (
            <RangeCtl label="flat cell to inspect" value={pick} min={0} max={rows * cols - 1} onChange={setPick} />
          )}
          <RangeCtl label="rows" value={rows} min={2} max={6} onChange={(v) => { setRows(v); setPick(Math.min(pick, v * cols - 1)); }} />
          <RangeCtl label="columns" value={cols} min={3} max={8} onChange={(v) => { setCols(v); setPick(Math.min(pick, rows * v - 1)); }} />
        </>
      }
      viz={
        <Stage>
          <ArrayGrid arr={a} cellPx={42} cellState={cellState} onCell={(flat) => setPick(flat)} ariaLabel="array being indexed" />
          <div className="mt-4 space-y-3">
            {mode === "basic" && (
              <div className="rounded-lg border border-viz-5/40 bg-viz-5/10 px-3 py-2 font-mono text-[12px] text-ink">
                a[{r}, {c}] = {a.data[pick]} · flat index {pick} = {r}×{cols} + {c}
              </div>
            )}
            {mode === "negative" && (
              <div className="rounded-lg border border-viz-5/40 bg-viz-5/10 px-3 py-2 font-mono text-[12px] text-ink">
                a[{r - rows}, {c - cols}] = {a.data[pick]} — the same cell as a[{r}, {c}]
              </div>
            )}
            {mode === "fancy" && (
              <ConsoleOut label={`a[${JSON.stringify(fancyList)}] — shape ${formatShape(fancy.result.shape)}`} text={formatArray(fancy.result)} />
            )}
            {mode === "boolean" && (
              <ConsoleOut label={`a[mask] — ${mask.filter(Boolean).length} cells kept, shape (${masked.data.length},)`} text={`[${masked.data.join(", ")}]`} />
            )}
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            <strong>Basic indexing</strong> with integers returns a scalar and consumes axes. <strong>Negative
            indices</strong> wrap around: <span className="font-mono">a[-1, -1]</span> is the bottom-right corner —
            handy when you do not know the size.
          </p>
          <p>
            <strong>Fancy indexing</strong> (a list of positions) can select scattered rows in any order and even
            repeat them — the result is a new, copied array. <strong>Boolean masks</strong> keep exactly the cells
            where the mask is True; <span className="font-mono">a[a &gt; 5]</span> is the everyday filter.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 7 · slicing
// ---------------------------------------------------------------------------

export function SlicingDemo() {
  const [dim, setDim] = useState<"1d" | "2d">("2d");
  const [start, setStart] = useState(1);
  const [stop, setStop] = useState(3);
  const [step, setStep] = useState(1);
  const [colStart, setColStart] = useState(0);
  const [colStop, setColStop] = useState(4);
  const [neg, setNeg] = useState(false);

  const rows = 4;
  const cols = 6;
  const a2 = useMemo(() => shapedArange([rows, cols]), []);
  const a1 = useMemo(() => arange(12), []);

  const rowPart: SlicePart = { start: neg ? start - rows : start, stop: neg ? stop - rows : stop, step };
  const colPart: SlicePart = { start: colStart, stop: colStop, step: 1 };

  const sl1 = useMemo(() => sliceNd(a1, [rowPart]), [a1, start, stop, step, neg]);
  const sl2 = useMemo(() => sliceNd(a2, [rowPart, colPart]), [a2, start, stop, step, neg, colStart, colStop]);

  const expr = dim === "1d" ? `a[${start}:${stop}:${step}]` : `a[${neg ? `${start - rows}:${stop - rows}` : `${start}:${stop}`}, ${colStart}:${colStop}]`;
  const sl = dim === "1d" ? sl1 : sl2;
  const slArr: NdArray = { data: sl.values, shape: sl.resultShape };
  const expr1d = `a[${neg ? `${start - 12}:${stop - 12}` : `${start}:${stop}`}:${step}]`;

  const cellState = (flat: number, idx: number[]): CellVisual => {
    const inRows = dim === "1d" ? true : idx[0] >= (neg ? start - rows : start) && idx[0] < (neg ? stop - rows + rows : stop);
    const rowOk = dim === "1d" ? true : idx[0] >= start && idx[0] < stop;
    const colOk = dim === "1d" ? true : idx[1] >= colStart && idx[1] < colStop;
    const selected = dim === "1d" ? sl.flats.includes(flat) : sl.flats.includes(flat);
    return selected ? { tone: 4 } : inRows && rowOk && colOk ? { dimmed: false } : { dimmed: true };
  };

  const code = `import numpy as np

a = ${dim === "1d" ? "np.arange(12)" : `np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})`}
b = a[${dim === "1d" ? expr1d : `${neg ? `${start - rows}:${stop - rows}` : `${start}:${stop}`}, ${colStart}:${colStop}`}]
print(b)
print("shape:", b.shape)`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · slicing"
      title="start : stop : step — and why stop is excluded"
      subtitle="Watch exactly which cells a slice selects, then read the resulting array it returns. Step can even run backwards."
      controls={
        <>
          <ChipsCtl label="array" value={dim} options={[{ value: "1d" as const, label: "1-D" }, { value: "2d" as const, label: "2-D" }]} onChange={setDim} />
          <RangeCtl label="row start (inclusive)" value={start} min={neg ? -rows : 0} max={neg ? 0 : rows} onChange={(v) => setStart(Math.min(v, stop - 1))} />
          <RangeCtl label="row stop (exclusive)" value={stop} min={neg ? start + 1 : start + 1} max={neg ? 1 : rows} onChange={setStop} />
          <RangeCtl label="step" value={step} min={1} max={3} onChange={setStep} />
          <ToggleCtl label="negative index form" value={neg} onChange={setNeg} hint="Write a[-3:-1] instead of a[1:3] — the same cells, counted from the end." />
          {dim === "2d" && (
            <>
              <RangeCtl label="column start" value={colStart} min={0} max={cols - 1} onChange={(v) => setColStart(Math.min(v, colStop - 1))} />
              <RangeCtl label="column stop" value={colStop} min={colStart + 1} max={cols} onChange={setColStop} />
            </>
          )}
        </>
      }
      viz={
        <Stage>
          <p className="mb-3 font-mono text-[13px] text-ink">
            <span className="text-ink-3">expr</span> {dim === "1d" ? expr1d : expr}
            <span className="ml-3 text-ink-3">→</span> shape {formatShape(sl.resultShape)}
          </p>
          <ArrayGrid
            arr={dim === "1d" ? a1 : a2}
            cellPx={40}
            cellState={cellState}
            ariaLabel="array with the slice selected"
          />
          <div className="mt-4">
            <ConsoleOut label="the slice returns a view" text={formatArray(slArr)} />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            A slice selects <strong>[start, stop)</strong> — start is included, stop is not, which is why{" "}
            <span className="font-mono">a[1:3]</span> gives two elements, not three. Omitting either side opens it to
            the array edge.
          </p>
          <p>
            Every slice is a <strong>view</strong>, not a copy: the result shares memory with the source, so writing{" "}
            <span className="font-mono">b[0] = 999</span> would change <span className="font-mono">a</span> too. Copy
            explicitly with <span className="font-mono">.copy()</span> when you need independence.
          </p>
          <p>
            Negative bounds count from the end: with {rows} rows, <span className="font-mono">a[-{rows - start}:</span>{" "}
            <span className="font-mono">-{rows - stop}]</span> selects the same rows as{" "}
            <span className="font-mono">a[{start}:{stop}]</span>.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 8 · reshaping
// ---------------------------------------------------------------------------

const RESHAPE_TARGETS = [
  [6, 4],
  [4, 6],
  [2, 12],
  [3, 8],
  [2, 3, 4],
  [12, 2],
];

export function ReshapingDemo() {
  const [ti, setTi] = useState(0);
  const [showFlat, setShowFlat] = useState(true);
  const target = RESHAPE_TARGETS[ti];
  const source = useMemo(() => arange(24), []);
  const reshaped = useMemo(() => reshape(source, target), [target]);
  const trace = useMemo(() => reshapeTrace(source, target), [target]);

  const code = `import numpy as np

a = np.arange(24)
b = a.reshape(${target.join(", ")})   # C (row-major) order by default
print(b)
print(b.ravel())              # back to the flat strip — unchanged order
c = a.reshape(${target.join(", ")}, order="F")  # Fortran order: column-major
print(c)`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · reshaping"
      title="reshape re-folds memory in row-major order"
      subtitle="The 24 values keep their flat order; the shape change re-lays them out left-to-right, top-to-bottom, layer-by-layer. Every cell shows where it came from."
      controls={
        <>
          <ChipsCtl label="target shape" value={ti} options={RESHAPE_TARGETS.map((s, i) => ({ value: i, label: formatShape(s) }))} onChange={setTi} />
          <ToggleCtl label="show source flat index" value={showFlat} onChange={setShowFlat} hint="Each cell is annotated with its position in the original (24,) strip." />
        </>
      }
      viz={
        <Stage>
          <p className="mb-2 font-mono text-[11.5px] text-ink-3">a = np.arange(24) — shape (24,)</p>
          <ArrayGrid arr={source} cellPx={30} cellState={() => ({ tone: 3 })} showRails={false} ariaLabel="source strip" />
          <div className="my-4 flex items-center gap-2 text-[11px] text-ink-3">
            <span className="font-mono">.reshape({target.join(", ")})</span>
            <span className="h-px flex-1 border-t border-dashed border-border-subtle" />
            <span className="font-mono text-[10px]">size {shapeSize(target)} = 24 ✓</span>
          </div>
          <ArrayGrid
            arr={reshaped}
            cellPx={38}
            showFlat={false}
            cellState={(flat) => ({ tone: 4, badge: showFlat ? String(trace[flat].from) : undefined })}
            layerLabel={(l) => `b[${l}]`}
            ariaLabel={`reshaped to ${formatShape(target)}`}
          />
          <div className="mt-4 space-y-2">
            <StatChips
              items={[
                { label: "from", value: "(24,)" },
                { label: "to", value: formatShape(target) },
                { label: "moved", value: "0 elements — a view" },
              ]}
              tone="var(--dv-viz-5)"
            />
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            Reshaping follows <strong>C (row-major) order</strong>: values fill the last axis fastest, exactly like
            reading text. Trace the badges: source flat {trace[0]?.from} lands at b[0, 0], flat {trace[1]?.from} at
            the next cell of the row, and after {target[target.length - 1]} of them the row wraps.
          </p>
          <p>
            Because no data moves, <span className="font-mono">reshape</span> returns a <strong>view</strong> whenever
            it can. <span className="font-mono">ravel()</span> flattens back — and returns the same values in the same
            order. <span className="font-mono">-1</span> lets NumPy infer one axis:{" "}
            <span className="font-mono">reshape(4, -1)</span> → shape (4, 6).
          </p>
          <p>
            <span className="font-mono">order=&quot;F&quot;</span> (Fortran) fills columns first instead — the run
            button shows both layouts side by side.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 9 · broadcasting
// ---------------------------------------------------------------------------

const BC_PRESETS: Array<{ label: string; a: number[]; b: number[] }> = [
  { label: "(2, 3) + (3,)", a: [2, 3], b: [3] },
  { label: "(3, 1) + (1, 4)", a: [3, 1], b: [1, 4] },
  { label: "(4, 1) + (3,)", a: [4, 1], b: [3] },
  { label: "(1,) + (5, 4)", a: [1], b: [5, 4] },
  { label: "(3, 2) + (3,)", a: [3, 2], b: [3] },
];

export function BroadcastingDemo() {
  const [pi, setPi] = useState(0);
  const [op, setOp] = useState<BinaryOp>("+");
  const [hoverOut, setHoverOut] = useState<number | null>(null);
  const preset = BC_PRESETS[pi];

  const A = useMemo(() => shapedArange(preset.a, 1, 1, 3), [preset]);
  const B = useMemo(() => shapedArange(preset.b, 10, 5), [preset]);
  const verdict = broadcastShapes(preset.a, preset.b);
  const res = useMemo(() => {
    if (!verdict) return null;
    try {
      return broadcastOp(A, B, op);
    } catch {
      return null;
    }
  }, [A, B, op, verdict]);

  const srcCell = (side: "a" | "b", flat: number): CellVisual => {
    if (!res || hoverOut === null) return { tone: side === "a" ? 4 : 2 };
    const src = side === "a" ? res.aSrc[hoverOut] : res.bSrc[hoverOut];
    return flat === src ? { tone: side === "a" ? 4 : 2, selected: true } : { tone: side === "a" ? 4 : 2, dimmed: true };
  };

  const code = verdict
    ? `import numpy as np

A = np.arange(1, ${shapeSize(preset.a) + 1}).reshape(${preset.a.join(", ")}) * ${preset.a.length === 1 ? "1" : "1"}
B = np.array(${pyList(B.data)})
C = A ${op} B              # broadcasting at work
print(C.shape)             # ${formatShape(verdict.shape)}
print(C)`
    : `import numpy as np

A = np.zeros((${preset.a.join(", ")}))
B = np.zeros((${preset.b.join(", ")}))
C = A ${op} B              # ValueError!
print(C)`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · broadcasting"
      title="How two shapes agree — dimension by dimension"
      subtitle="NumPy compares shapes from the trailing edge. Equal sizes pass, a 1 stretches, and nothing else is allowed. Hover any result cell to see which source cells fed it."
      controls={
        <>
          <ChipsCtl label="shape pair" value={pi} options={BC_PRESETS.map((p, i) => ({ value: i, label: p.label }))} onChange={setPi} />
          <ChipsCtl
            label="operation"
            value={op}
            options={(["+", "-", "*"] as BinaryOp[]).map((o) => ({ value: o, label: `A ${o} B` }))}
            onChange={setOp}
          />
        </>
      }
      viz={
        <Stage>
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">A · shape {formatShape(preset.a)}</p>
              <ArrayGrid arr={A} cellPx={38} cellState={(f) => srcCell("a", f)} ariaLabel="operand A" />
            </div>
            <div>
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">B · shape {formatShape(preset.b)}</p>
              <ArrayGrid arr={B} cellPx={38} cellState={(f) => srcCell("b", f)} ariaLabel="operand B" />
            </div>
          </div>

          <div className="my-4 overflow-x-auto rounded-lg border border-border-subtle">
            <table className="w-full min-w-[420px] font-mono text-[11.5px]">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-inset text-ink-3">
                  <th className="px-3 py-1.5 text-left font-semibold">dim</th>
                  <th className="px-3 py-1.5 text-left font-semibold">A</th>
                  <th className="px-3 py-1.5 text-left font-semibold">B</th>
                  <th className="px-3 py-1.5 text-left font-semibold">result</th>
                  <th className="px-3 py-1.5 text-left font-semibold">verdict</th>
                </tr>
              </thead>
              <tbody>
                {verdict ? (
                  verdict.verdicts.map((v) => (
                    <tr key={v.dim} className="border-b border-border-subtle/60 last:border-0">
                      <td className="px-3 py-1.5 text-ink-3">axis {v.dim}</td>
                      <td className="px-3 py-1.5 text-ink">{v.a}</td>
                      <td className="px-3 py-1.5 text-ink">{v.b}</td>
                      <td className="px-3 py-1.5 text-ink">{v.out}</td>
                      <td className="px-3 py-1.5">
                        {v.aKind === "stretch" || v.bKind === "stretch" ? (
                          <span className="rounded bg-viz-9/15 px-1.5 py-0.5 text-ink-2">1 → {v.out} (stretched)</span>
                        ) : v.aKind === "pad" || v.bKind === "pad" ? (
                          <span className="rounded bg-viz-2/15 px-1.5 py-0.5 text-ink-2">new axis prepended</span>
                        ) : (
                          <span className="rounded bg-viz-5/15 px-1.5 py-0.5 text-ink-2">equal ✓</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-3 py-2 text-viz-4">
                      shapes ({preset.a.join(", ")}) and ({preset.b.join(", ")}) are not broadcastable — trailing
                      dimensions {preset.a[preset.a.length - 1]} and {preset.b[preset.b.length - 1]} disagree and
                      neither is 1.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {res && (
            <div
              onMouseLeave={() => setHoverOut(null)}
            >
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">
                A {op} B · shape {formatShape(res.shape)} — hover a cell
              </p>
              <ArrayGrid
                arr={res.result}
                cellPx={38}
                cellState={(f) => (hoverOut === f ? { tone: 1, selected: true } : { tone: 1 })}
                onCell={(f) => setHoverOut(hoverOut === f ? null : f)}
                ariaLabel="broadcast result"
              />
            </div>
          )}
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            Broadcasting is how NumPy applies an operation to arrays of different shapes without copying data. The
            rules, applied to each dimension from the <strong>right</strong>:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>equal sizes → pass;</li>
            <li>one side is 1 → it stretches to the other size (its values repeat);</li>
            <li>a missing dimension → a new axis of length 1 is prepended;</li>
            <li>anything else → <span className="font-mono">ValueError</span>.</li>
          </ol>
          <p>
            The classic use: a (rows, cols) matrix plus a (cols,) row vector — every row gets the same offset, like
            adding a per-column bias. The (3, 1) + (1, 4) preset shows both sides stretching at once into a full
            3×4 grid.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 10 · vectorization
// ---------------------------------------------------------------------------

export function VectorizationDemo() {
  const [n, setN] = useState(6);
  const [op, setOp] = useState<BinaryOp>("*");
  const [lift, setLift] = useState(false);

  const a = useMemo(() => shapedArange([n], 2), [n]);
  const b = useMemo(() => shapedArange([n], 3), [n]);
  const { lanes } = vectorizedLanes(a, b, op);
  const applied = useMemo(() => {
    if (!lift) return b;
    return unaryMap(broadcastOp(a, b, op).result, "square");
  }, [a, b, op, lift]);

  const code = `import numpy as np, time

n = ${n * 100_000}
a = np.arange(2, n + 2)
b = np.arange(3, n + 3)

t0 = time.perf_counter()
out = a ${op} b                      # vectorized: one C-level pass
t_vec = time.perf_counter() - t0

t0 = time.perf_counter()
out = [a[i] ${op} b[i] for i in range(n)]   # Python loop: per-element dispatch
t_loop = time.perf_counter() - t0

print(f"vectorized: {t_vec*1000:.2f} ms")
print(f"python loop: {t_loop*1000:.2f} ms")
print(f"speed-up: {t_loop/t_vec:.0f}x")`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · vectorization"
      title="One vectorized expression replaces the whole loop"
      subtitle="Each lane below is one real arithmetic step the machine performs. The same expression scaled to ${n * 100}k elements is what the run button times — for real."
      controls={
        <>
          <RangeCtl label="elements shown" value={n} min={4} max={10} onChange={setN} />
          <ChipsCtl label="operation" value={op} options={(["+", "*"] as BinaryOp[]).map((o) => ({ value: o, label: `a ${o} b` }))} onChange={setOp} />
          <ToggleCtl label="then square everything" value={lift} onChange={setLift} hint="Chained vectorized ops are still one C pass per op — no loops appear." />
        </>
      }
      viz={
        <Stage>
          <div className="space-y-1.5 font-mono text-[12px]">
            <p className="text-ink-3">a = np.arange(2, {n + 2})</p>
            <p className="text-ink-3">b = np.arange(3, {n + 3})</p>
            <p className="text-ink">
              c = a {op} b{lift ? " ** 2" : ""}
            </p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[460px] border-collapse font-mono text-[12px] tabular-nums">
              <thead>
                <tr className="border-b border-border-subtle text-ink-3">
                  <th className="px-3 py-1.5 text-left font-semibold">i</th>
                  <th className="px-3 py-1.5 text-right font-semibold">a[i]</th>
                  <th className="px-3 py-1.5 text-right font-semibold">b[i]</th>
                  <th className="px-3 py-1.5 text-right font-semibold">c[i]</th>
                </tr>
              </thead>
              <tbody>
                {lanes.map((lane) => {
                  const out = lift ? applied.data[lane.i] : lane.out;
                  return (
                    <tr key={lane.i} className="border-b border-border-subtle/50 last:border-0">
                      <td className="px-3 py-1 text-ink-3">{lane.i}</td>
                      <td className="px-3 py-1 text-right text-ink">{lane.aVal}</td>
                      <td className="px-3 py-1 text-right text-ink">{lane.bVal}</td>
                      <td className="px-3 py-1 text-right font-semibold text-viz-5">{Number.isFinite(out) ? out.toFixed(0) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <StatChips
              items={[
                { label: "lanes", value: String(n) },
                { label: "loops you write", value: "0" },
                { label: "dtype dispatches", value: `${n} → 1` },
              ]}
              tone="var(--dv-viz-5)"
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="This run measures real wall-clock times inside your browser (Pyodide + NumPy). Expect the vectorized pass to be many times faster than the Python loop."
      explanation={
        <>
          <p>
            <span className="font-mono">a {op} b</span> looks like one operation, and at the NumPy level it is: a
            compiled ufunc walks both arrays once in C. The Python equivalent — indexing, dispatching the operator,
            boxing each result — pays interpreter overhead on every element.
          </p>
          <p>
            That is the whole trick behind NumPy speed: not faster arithmetic, but <strong>amortizing the
            bookkeeping</strong> across millions of elements. Press run and read the measured speed-up.
          </p>
          <p>
            Vectorized style also composes: <span className="font-mono">np.sqrt(x) + 1</span> stays loop-free at the
            Python level, whatever the array size.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 11 · matrix multiplication
// ---------------------------------------------------------------------------

export function MatrixMultiplicationDemo() {
  const [m, setM] = useState(3);
  const [k, setK] = useState(4);
  const [n, setN] = useState(2);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const A = useMemo(() => shapedArange([m, k], 1), [m, k]);
  const B = useMemo(() => shapedArange([k, n], 2, 3), [k, n]);
  const mm = useMemo(() => {
    try {
      return matmul(A, B);
    } catch {
      return null;
    }
  }, [A, B]);

  const totalSteps = mm ? mm.steps.length : 0;

  useEffect(() => {
    if (!playing || !mm) return;
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= totalSteps) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 900);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, mm, totalSteps]);

  const stepData = mm && step < totalSteps ? mm.steps[step] : null;
  const [ci, cj] = stepData ? [stepData.i, stepData.j] : [0, 0];

  const aState = (flat: number, idx: number[]): CellVisual => {
    if (!stepData) return { tone: 4 };
    const inRow = idx[0] === ci;
    const used = stepData.terms.some((t) => t.aFlat === flat);
    return used ? { tone: 1, selected: true } : inRow ? { tone: 4, dimmed: false } : { dimmed: true };
  };
  const bState = (flat: number, idx: number[]): CellVisual => {
    if (!stepData) return { tone: 2 };
    const inCol = idx[1] === cj;
    const used = stepData.terms.some((t) => t.bFlat === flat);
    return used ? { tone: 1, selected: true } : inCol ? { tone: 2, dimmed: false } : { dimmed: true };
  };
  const cState = (flat: number, idx: number[]): CellVisual => {
    if (!mm) return { dimmed: true };
    const done = idx[0] * n + idx[1] < step;
    const current = stepData && idx[0] === ci && idx[1] === cj;
    return current ? { tone: 1, selected: true, badge: String(mm.steps[step].sum) } : done ? { tone: 9 } : { dimmed: true };
  };

  const code = `import numpy as np

A = np.arange(1, ${m * k + 1}).reshape(${m}, ${k})
B = np.arange(2, ${k * n * 3 + 2}).reshape(${k}, ${n})  # ${k}×${n}, step 3
C = A @ B                    # or np.matmul(A, B)
print(C.shape)               # (${m}, ${n})
print(C)

# the dot product behind cell C[0, 0]:
print(A[0, :] @ B[:, 0])     # ${mm ? mm.steps[0].sum : "…"} — same as C[0, 0]`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · matrix multiplication"
      title="Every cell is a row · column dot product"
      subtitle="A @ B multiplies m×k by k×n. Step through the computation: the highlighted row of A and column of B meet, multiply pairwise, and sum into one cell of C."
      controls={
        <>
          <RangeCtl label="m — rows of A" value={m} min={2} max={5} onChange={(v) => { setM(v); setStep(0); }} />
          <RangeCtl label="k — shared inner dimension" value={k} min={2} max={6} onChange={(v) => { setK(v); setStep(0); }} />
          <RangeCtl label="n — columns of B" value={n} min={1} max={4} onChange={(v) => { setN(v); setStep(0); }} />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep(Math.max(0, step - 1))}
              className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink-2 hover:border-viz-1/50"
              aria-label="previous step"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="flex items-center gap-1.5 rounded-lg border border-viz-1/50 bg-viz-1/15 px-2.5 py-1.5 text-[11.5px] font-semibold text-ink"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "pause" : "play"}
            </button>
            <button
              type="button"
              onClick={() => setStep(Math.min(totalSteps - 1, step + 1))}
              className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink-2 hover:border-viz-1/50"
              aria-label="next step"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="font-mono text-[11px] text-ink-3">
            step {Math.min(step + 1, totalSteps)} / {totalSteps} — C[{ci}, {cj}]
          </p>
        </>
      }
      viz={
        <Stage>
          <div className="flex flex-wrap items-start gap-4">
            <div>
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">A · ({m}, {k})</p>
              <ArrayGrid arr={A} cellPx={36} cellState={aState} showRails={false} ariaLabel="matrix A" />
            </div>
            <span className="pt-8 font-mono text-lg text-ink-3">@</span>
            <div>
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">B · ({k}, {n})</p>
              <ArrayGrid arr={B} cellPx={36} cellState={bState} showRails={false} ariaLabel="matrix B" />
            </div>
            <span className="pt-8 font-mono text-lg text-ink-3">=</span>
            <div>
              <p className="mb-2 font-mono text-[11.5px] text-ink-2">C · ({m}, {n})</p>
              <ArrayGrid arr={mm ? mm.result : { data: [], shape: [0] }} cellPx={36} cellState={cState} showRails={false} ariaLabel="product matrix" />
            </div>
          </div>
          {stepData && (
            <div className="mt-4 rounded-lg border border-viz-5/40 bg-viz-5/10 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-ink">
              C[{ci}, {cj}] = {stepData.terms.map((t) => `${t.aVal}·${t.bVal}`).join(" + ")} ={" "}
              <strong className="text-viz-5">{stepData.sum}</strong>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-lg border border-border-subtle bg-surface-inset px-2.5 py-1 font-mono text-[11px] text-ink-3">
              ({m}, <span className="text-viz-5">{k}</span>) @ (<span className="text-viz-5">{k}</span>, {n}) → ({m}, {n})
            </span>
            <span className="rounded-lg border border-border-subtle bg-surface-inset px-2.5 py-1 font-mono text-[11px] text-ink-3">
              inner dims must match
            </span>
            <span className="rounded-lg border border-border-subtle bg-surface-inset px-2.5 py-1 font-mono text-[11px] text-ink-3">
              {m * n} dot products × {k} multiply-adds
            </span>
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            The matrix product is defined only when the <strong>inner dimensions agree</strong>: (m, k) @ (k, n). The
            result is (m, n). NumPy raises <span className="font-mono">ValueError</span> otherwise.
          </p>
          <p>
            Cell C[i, j] = row i of A · column of B — a dot product of k multiply-adds. That is k³-less glamorous than
            it sounds: it is also why @ is the workhorse of graphics (transformations) and machine learning
            (layers = matrix products).
          </p>
          <p>
            <span className="font-mono">*</span> is different — it is elementwise and needs (broadcast-)compatible
            shapes. Mixing up <span className="font-mono">*</span> and <span className="font-mono">@</span> is the
            classic NumPy bug.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 12 · array operations
// ---------------------------------------------------------------------------

export function ArrayOperationsDemo() {
  const [tab, setTab] = useState<"elementwise" | "unary" | "reduce" | "compare">("elementwise");
  const [op, setOp] = useState<BinaryOp>("*");
  const [ufn, setUfn] = useState<UnaryFn>("sqrt");
  const [red, setRed] = useState<ReduceOp>("sum");
  const [axis, setAxis] = useState<0 | 1 | null>(null);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);

  const A = useMemo(() => shapedArange([rows, cols], 1), [rows, cols]);
  const Bv = useMemo(() => shapedArange([rows, cols], 10, 7), [rows, cols]);

  const elementwise = useMemo(() => broadcastOp(A, Bv, op), [A, Bv, op]);
  const unaryRes = useMemo(() => unaryMap(A, ufn), [A, ufn]);
  const reduction = useMemo(() => reduceAxis(A, red, axis), [A, red, axis]);
  const cmpRes = useMemo(() => compare(A, Bv, ">"), [A, Bv]);

  const groupOf = (flat: number): number | undefined =>
    tab === "reduce" && axis !== null ? reduction.groups[flat] : undefined;

  const code =
    tab === "elementwise"
      ? `import numpy as np

A = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
B = np.arange(10, ${10 + rows * cols * 7}, 7).reshape(${rows}, ${cols})
print(A ${op} B)          # element-wise: same shape in, same shape out`
      : tab === "unary"
        ? `import numpy as np

A = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
print(np.${ufn}(A))       # a ufunc: one function, applied per element`
        : tab === "reduce"
          ? `import numpy as np

A = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
print(A.${red}(${axis === null ? "" : `axis=${axis}`}))${axis === null ? "" : `   # shape ${formatShape(reduction.result.shape)}`}`
          : `import numpy as np

A = np.arange(1, ${rows * cols + 1}).reshape(${rows}, ${cols})
B = np.arange(10, ${10 + rows * cols * 7}, 7).reshape(${rows}, ${cols})
mask = A > B
print(mask)               # dtype: bool — same shape, True where A wins
print(A[mask])            # filter with it`;

  return (
    <DemoFrame
      lib="numpy"
      eyebrow="NumPy · array operations"
      title="One array in, one array out — or one scalar"
      subtitle="Elementwise binaries, unary ufuncs, axis reductions and boolean comparisons: the four everyday shapes of NumPy work."
      controls={
        <>
          <ChipsCtl
            label="family"
            value={tab}
            options={[
              { value: "elementwise" as const, label: "A ⊙ B" },
              { value: "unary" as const, label: "f(A)" },
              { value: "reduce" as const, label: "reduce" },
              { value: "compare" as const, label: "A > B" },
            ]}
            onChange={setTab}
          />
          {tab === "elementwise" && (
            <ChipsCtl label="operator" value={op} options={(["+", "-", "*", "//", "**"] as BinaryOp[]).map((o) => ({ value: o, label: o }))} onChange={setOp} />
          )}
          {tab === "unary" && (
            <ChipsCtl label="ufunc" value={ufn} options={(["sqrt", "square", "exp", "abs", "neg"] as UnaryFn[]).map((f) => ({ value: f, label: `np.${f}` }))} onChange={setUfn} />
          )}
          {tab === "reduce" && (
            <>
              <ChipsCtl label="reduction" value={red} options={(["sum", "mean", "max", "std"] as ReduceOp[]).map((r) => ({ value: r, label: r }))} onChange={setRed} />
              <ChipsCtl
                label="axis"
                value={String(axis) as "null" | "0" | "1"}
                options={[
                  { value: "null", label: "all" },
                  { value: "0", label: "axis 0" },
                  { value: "1", label: "axis 1" },
                ]}
                onChange={(v) => setAxis(v === "null" ? null : (Number(v) as 0 | 1))}
              />
            </>
          )}
          <RangeCtl label="rows" value={rows} min={2} max={5} onChange={setRows} />
          <RangeCtl label="columns" value={cols} min={3} max={7} onChange={setCols} />
        </>
      }
      viz={
        <Stage>
          <div className="space-y-3">
            {tab !== "unary" && tab !== "reduce" && (
              <div>
                <p className="mb-1.5 font-mono text-[11.5px] text-ink-2">A</p>
                <ArrayGrid arr={A} cellPx={38} cellState={() => ({ tone: 4 })} ariaLabel="array A" />
              </div>
            )}
            {tab === "elementwise" && (
              <>
                <p className="font-mono text-[11.5px] text-ink-3">A {op} B →</p>
                <div>
                  <p className="mb-1.5 font-mono text-[11.5px] text-ink-2">B</p>
                  <ArrayGrid arr={Bv} cellPx={38} cellState={() => ({ tone: 2 })} ariaLabel="array B" />
                </div>
                <ConsoleOut label={`result · shape ${formatShape(elementwise.result.shape)}`} text={formatArray(elementwise.result)} />
              </>
            )}
            {tab === "unary" && (
              <ConsoleOut label={`np.${ufn}(A) · shape ${formatShape(unaryRes.shape)}`} text={formatArray(unaryRes)} />
            )}
            {tab === "reduce" && (
              <div className="space-y-3">
                <ArrayGrid
                  arr={A}
                  cellPx={38}
                  cellState={(flat) => (groupOf(flat) !== undefined ? { tone: groupOf(flat)! } : { tone: 4 })}
                  ariaLabel="array with reduction groups highlighted"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-[11.5px] text-ink-3">
                    A.{red}({axis === null ? "" : `axis=${axis}`}) →
                  </span>
                  <ConsoleOut label={`shape ${formatShape(reduction.result.shape)}`} text={formatArray(reduction.result)} />
                </div>
                {axis !== null && (
                  <div className="flex flex-wrap gap-1.5">
                    {reduction.groupLabels.map((lbl, i) => (
                      <span key={lbl} className={cn("rounded-md border px-2 py-0.5 font-mono text-[10.5px]", TONE_CLASS[i % TONE_CLASS.length])}>
                        {lbl} → {formatScalar(reduction.result.data[i])}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            {tab === "compare" && (
              <>
                <ArrayGrid
                  arr={A}
                  cellPx={38}
                  cellState={(flat) => (cmpRes.data[flat] ? { tone: 9 } : { dimmed: true })}
                  ariaLabel="A greater than B mask"
                />
                <p className="font-mono text-[11.5px] text-ink-3">
                  {cmpRes.data.filter((v) => v === 1).length} of {rows * cols} cells satisfy A &gt; B — the mask has
                  dtype bool and the same shape.
                </p>
              </>
            )}
          </div>
        </Stage>
      }
      code={code}
      explanation={
        <>
          <p>
            NumPy operations keep their promise: <strong>same shape in, same shape out</strong> for elementwise work.
            Binary operators map position-to-position; unary ufuncs like{" "}
            <span className="font-mono">np.sqrt</span> apply one compiled function per element.
          </p>
          <p>
            Reductions (<span className="font-mono">sum</span>, <span className="font-mono">mean</span>,{" "}
            <span className="font-mono">std</span>…) collapse one axis: <em>axis=0</em> folds rows into one value per
            column; <em>axis=1</em> folds each row into one value; no axis folds everything into a scalar.
          </p>
          <p>
            Comparisons produce <strong>boolean arrays</strong> — the currency of filtering, since{" "}
            <span className="font-mono">A[mask]</span> keeps exactly the True positions.
          </p>
        </>
      }
    />
  );
}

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
