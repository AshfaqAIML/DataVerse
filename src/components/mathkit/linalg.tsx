"use client";

/**
 * mathkit/linalg.tsx — the linear-algebra lab collection.
 *
 * Vector2DLab · Vector3DView · ScalarMultiplicationLab · MatrixVectorLab ·
 * MatrixMultiplyLab · TransformationComposer · EigenExplorer
 *
 * Vectors are draggable AND coordinate-editable; matrices are editable via
 * number inputs; determinants, inverses, eigenvalues and eigenvectors are
 * computed with the exact closed-form formulas shown in KaTeX.
 */

import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GkFrame, GkPlot, GkReadouts, GkTip, GlowDot, useGkSurface, type GkMap } from "../graphkit/frame";
import { seriesFor, fmt } from "../graphkit/tokens";
import { FormulaBar, MathTex } from "./mathtex";
import { Chip, ParamGrid, ParamRow, Seg, Verdict, nfmt, signed } from "./controls";

const C = { a: "#8189DF", b: "#57BDCE", sum: "#A98BDF", good: "#4FC492", warn: "#E3A669", bad: "#E08BA0", dim: "#9AA3B5" };



// arrow helper shared by the vector labs
function arrow(m: GkMap, from: { x: number; y: number }, to: { x: number; y: number }, color: string, width: number, dashed?: boolean, opacity = 0.95) {
  const p0 = { x: m.toX(from.x), y: m.toY(from.y) };
  const p1 = { x: m.toX(to.x), y: m.toY(to.y) };
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const head = 11;
  const shaft = Math.max(len - head, 0);
  const ex = p0.x + ux * shaft;
  const ey = p0.y + uy * shaft;
  const wing = 5.4;
  return (
    <g opacity={opacity}>
      <line x1={p0.x} y1={p0.y} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} />
      <polygon points={`${p1.x},${p1.y} ${ex - uy * wing},${ey + ux * wing} ${ex + uy * wing},${ey - ux * wing}`} fill={color} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// 8 · Vector2DLab — vectors, addition, difference, dot product, angle
// ---------------------------------------------------------------------------

export function Vector2DLab({ title = "Two-dimensional vectors", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [va, setVa] = useState({ x: 3, y: 2 });
  const [vb, setVb] = useState({ x: -1.5, y: 3 });
  const [dragging, setDragging] = useState<"a" | "b" | null>(null);
  const [showSum, setShowSum] = useState(true);
  const [showDot, setShowDot] = useState(false);
  const [showAngle, setShowAngle] = useState(true);

  const dot = va.x * vb.x + va.y * vb.y;
  const magA = Math.hypot(va.x, va.y);
  const magB = Math.hypot(vb.x, vb.y);
  const angle = magA > 0 && magB > 0 ? (Math.acos(Math.max(-1, Math.min(1, dot / (magA * magB)))) * 180) / Math.PI : 0;
  const sum = { x: va.x + vb.x, y: va.y + vb.y };
  const projScale = magB > 0 ? dot / (magB * magB) : 0;
  const proj = { x: vb.x * projScale, y: vb.y * projScale };

  const dragFromEvent = (e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    const py = ((e.clientY - rect.top) / rect.height) * m.H;
    return { x: Math.max(-5.5, Math.min(5.5, m.fromX(px))), y: Math.max(-5.5, Math.min(5.5, m.fromY(py))) };
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Drag the arrowheads or type exact coordinates — sum, dot product and the angle recompute live."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <>
          <Chip active={showSum} onClick={() => setShowSum(!showSum)}>a + b</Chip>
          <Chip active={showDot} onClick={() => setShowDot(!showDot)}>projection</Chip>
          <Chip active={showAngle} onClick={() => setShowAngle(!showAngle)}>angle</Chip>
        </>
      }
    >
      <FormulaBar
        tex={`\\vec a = \\begin{pmatrix}${nfmt(va.x, 1)} \\\\ ${nfmt(va.y, 1)}\\end{pmatrix}\\;\\; \\vec b = \\begin{pmatrix}${nfmt(vb.x, 1)} \\\\ ${nfmt(vb.y, 1)}\\end{pmatrix}\\;\\; \\vec a \\cdot \\vec b = ${nfmt(dot, 2)}`}
        note={Math.abs(dot) < 1e-9 ? "orthogonal (90°)" : dot > 0 ? "pointing mostly the same way" : "pointing mostly against each other"}
      />
      <ParamGrid>
        <ParamRow label="aₓ" tex="a_x" value={va.x} min={-5} max={5} step={0.25} onChange={(x) => setVa((v) => ({ ...v, x }))} />
        <ParamRow label="a_y" tex="a_y" value={va.y} min={-5} max={5} step={0.25} onChange={(y) => setVa((v) => ({ ...v, y }))} />
        <ParamRow label="bₓ" tex="b_x" value={vb.x} min={-5} max={5} step={0.25} onChange={(x) => setVb((v) => ({ ...v, x }))} />
        <ParamRow label="b_y" tex="b_y" value={vb.y} min={-5} max={5} step={0.25} onChange={(y) => setVb((v) => ({ ...v, y }))} />
      </ParamGrid>
      <GkPlot
        xMin={-6}
        xMax={6}
        yMin={-6}
        yMax={6}
        xLabel="x"
        yLabel="y"
        aspect={1.15}
        grid="fine"
        ariaLabel={`Vectors a (${va.x}, ${va.y}) and b (${vb.x}, ${vb.y})`}
        onPointer={(e, m) => {
          const p = dragFromEvent(e, m);
          if (e.type === "pointerdown") {
            const dA = Math.hypot(p.x - va.x, p.y - va.y);
            const dB = Math.hypot(p.x - vb.x, p.y - vb.y);
            const which = dA <= dB && dA < 0.9 ? "a" : dB < 0.9 ? "b" : null;
            setDragging(which);
            if (which === "a") setVa(p);
            if (which === "b") setVb(p);
          } else if (e.type === "pointermove" && dragging) {
            if (dragging === "a") setVa(p);
            else setVb(p);
          } else if (e.type === "pointerup" || e.type === "pointerleave") setDragging(null);
        }}
      >
        {(m) => {
          const o = { x: 0, y: 0 };
          return (
            <>
              {showSum && (
                <>
                  <polygon
                    points={`${m.toX(0)},${m.toY(0)} ${m.toX(va.x)},${m.toY(va.y)} ${m.toX(sum.x)},${m.toY(sum.y)} ${m.toX(vb.x)},${m.toY(vb.y)}`}
                    fill={C.sum}
                    opacity={mode === "screen" ? 0.1 : 0.09}
                  />
                  {arrow(m, va, sum, C.b, 1.4, true)}
                  {arrow(m, o, sum, C.sum, 2.4, true)}
                </>
              )}
              {showDot && magB > 0.05 && (
                <>
                  {arrow(m, o, proj, C.warn, 1.8)}
                  <line x1={m.toX(va.x)} y1={m.toY(va.y)} x2={m.toX(proj.x)} y2={m.toY(proj.y)} stroke={C.warn} strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />
                </>
              )}
              {arrow(m, { x: 0, y: 0 }, va, C.a, dragging === "a" ? 3 : 2.2)}
              {arrow(m, { x: 0, y: 0 }, vb, C.b, dragging === "b" ? 3 : 2.2)}
              {showAngle && (
                <g>
                  <path
                    d={`M ${m.toX(0) + 34 * Math.cos(Math.atan2(-va.y, va.x))} ${m.toY(0) + 34 * Math.sin(Math.atan2(-va.y, va.x))} A 34 34 0 0 ${angle > 0 ? 1 : 0} ${m.toX(0) + 34 * Math.cos(Math.atan2(-vb.y, vb.x))} ${m.toY(0) + 34 * Math.sin(Math.atan2(-vb.y, vb.x))}`}
                    fill="none"
                    stroke={C.sum}
                    strokeWidth={1.4}
                    strokeDasharray="3 3"
                    opacity={0.9}
                  />
                  <text x={m.toX(0) + 52} y={m.toY(0) + 4} className="fill-current font-mono text-[10px]" style={{ fill: C.sum }}>
                    {nfmt(angle, 1)}°
                  </text>
                </g>
              )}
              <g data-gk-nodrag>
                <GlowDot cx={m.toX(va.x)} cy={m.toY(va.y)} r={6} color={C.a} active={dragging === "a"} label="vector a head" focusable />
                <GlowDot cx={m.toX(vb.x)} cy={m.toY(vb.y)} r={6} color={C.b} active={dragging === "b"} label="vector b head" focusable />
                {showSum && <GlowDot cx={m.toX(sum.x)} cy={m.toY(sum.y)} r={5} color={C.sum} label="a + b head" focusable />}
              </g>
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={5}
        items={[
          { label: "|a|", value: nfmt(magA, 2), color: C.a },
          { label: "|b|", value: nfmt(magB, 2), color: C.b },
          { label: "a · b", value: nfmt(dot, 2), color: C.sum },
          { label: "∠(a, b)", value: `${nfmt(angle, 1)}°` },
          { label: "a + b", value: `(${nfmt(sum.x, 1)}, ${nfmt(sum.y, 1)})` },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 9 · Vector3DView — isometric 3-D vectors with component boxes
// ---------------------------------------------------------------------------

export function Vector3DView({ title = "Three-dimensional vectors", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [v, setV] = useState<[number, number, number]>([3, 2, 2.5]);
  const [w, setW] = useState<[number, number, number]>([-1, 3, 1]);
  const [showSum, setShowSum] = useState(true);
  const [yaw, setYaw] = useState(32);
  const [showW, setShowW] = useState(true);

  // isometric projection with a yaw slider (units per axis ≈ 52 px)
  const S = 52;
  const cx = 340;
  const cy = 300;
  const proj = (p: [number, number, number]) => {
    const th = (yaw * Math.PI) / 180;
    const rx = p[0] * Math.cos(th) - p[1] * Math.sin(th);
    const ry = p[0] * Math.sin(th) + p[1] * Math.cos(th);
    return { x: cx + rx * S, y: cy + ry * S * 0.48 - p[2] * S * 0.92 };
  };
  const mag = Math.hypot(...v);
  const magW = Math.hypot(...w);
  const sum: [number, number, number] = [v[0] + w[0], v[1] + w[1], v[2] + w[2]];
  const dot = v[0] * w[0] + v[1] * w[1] + v[2] * w[2];

  const arrow3 = (from: [number, number, number], to: [number, number, number], color: string, width: number, dashed?: boolean) => {
    const p0 = proj(from);
    const p1 = proj(to);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = 11;
    const ex = p1.x - ux * head;
    const ey = p1.y - uy * head;
    return (
      <g>
        <line x1={p0.x} y1={p0.y} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} />
        <polygon points={`${p1.x},${p1.y} ${ex - uy * 5.4},${ey + ux * 5.4} ${ex + uy * 5.4},${ey - ux * 5.4}`} fill={color} />
      </g>
    );
  };

  const O: [number, number, number] = [0, 0, 0];

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "An isometric view you can rotate: the dashed box shows the x, y and z components of v."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <>
          <Chip active={showW} onClick={() => setShowW(!showW)}>vector w</Chip>
          <Chip active={showSum} onClick={() => setShowSum(!showSum)}>v + w</Chip>
        </>
      }
    >
      <FormulaBar
        tex={`\\vec v = \\begin{pmatrix}${nfmt(v[0], 1)} \\\\ ${nfmt(v[1], 1)} \\\\ ${nfmt(v[2], 1)}\\end{pmatrix}\\quad |\\vec v| = \\sqrt{${nfmt(v[0] * v[0], 1)} + ${nfmt(v[1] * v[1], 1)} + ${nfmt(v[2] * v[2], 1)}} = ${nfmt(mag, 3)}`}
        note="three components, one length — Pythagoras in 3-D"
      />
      <ParamGrid>
        <ParamRow label="vₓ" tex="v_x" value={v[0]} min={-4} max={4} step={0.25} onChange={(x) => setV((p) => [x, p[1], p[2]])} />
        <ParamRow label="v_y" tex="v_y" value={v[1]} min={-4} max={4} step={0.25} onChange={(y) => setV((p) => [p[0], y, p[2]])} />
        <ParamRow label="v_z" tex="v_z" value={v[2]} min={-4} max={4} step={0.25} onChange={(z) => setV((p) => [p[0], p[1], z])} />
        <ParamRow label="view rotation" tex="\\theta" value={yaw} min={0} max={90} step={1} digits={0} onChange={setYaw} />
      </ParamGrid>
      <div className="gk-scroll gk-screen relative">
        {/* UX-06: role="group" (not "img") — the vector-head GlowDots inside
            are keyboard-focusable and must stay in the a11y tree. */}
        <svg viewBox="0 0 680 540" role="group" aria-label={`3-D vector (${v[0]}, ${v[1]}, ${v[2]}) in isometric view`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* axes */}
          {[
            { to: [4, 0, 0] as [number, number, number], label: "x", color: "#6FAEEA" },
            { to: [0, 4, 0] as [number, number, number], label: "y", color: "#4FC492" },
            { to: [0, 0, 3.6] as [number, number, number], label: "z", color: "#E3A669" },
          ].map((ax) => (
            <g key={ax.label}>
              {arrow3(O, ax.to, ax.color, 1.6)}
              <text x={proj(ax.to).x + 6} y={proj(ax.to).y + 4} className="fill-current font-mono text-[11px] font-semibold" style={{ fill: ax.color }}>
                {ax.label}
              </text>
            </g>
          ))}
          {/* ground grid */}
          {Array.from({ length: 9 }, (_, i) => -4 + i).map((g) => (
            <g key={g} opacity={0.16}>
              <line {...(() => { const a = proj([g, -4, 0]); const b = proj([g, 4, 0]); return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }; })()} stroke="#8189DF" strokeWidth={0.6} />
              <line {...(() => { const a = proj([-4, g, 0]); const b = proj([4, g, 0]); return { x1: a.x, y1: a.y, x2: b.x, y2: b.y }; })()} stroke="#8189DF" strokeWidth={0.6} />
            </g>
          ))}
          {/* component box of v */}
          <g opacity={0.75}>
            <line x1={proj(O).x} y1={proj(O).y} x2={proj([v[0], 0, 0]).x} y2={proj([v[0], 0, 0]).y} stroke="#6FAEEA" strokeWidth={1.2} strokeDasharray="4 3" />
            <line x1={proj([v[0], 0, 0]).x} y1={proj([v[0], 0, 0]).y} x2={proj([v[0], v[1], 0]).x} y2={proj([v[0], v[1], 0]).y} stroke="#4FC492" strokeWidth={1.2} strokeDasharray="4 3" />
            <line x1={proj([v[0], v[1], 0]).x} y1={proj([v[0], v[1], 0]).y} x2={proj(v).x} y2={proj(v).y} stroke="#E3A669" strokeWidth={1.2} strokeDasharray="4 3" />
          </g>
          {arrow3(O, v, C.a, 2.6)}
          {showW && arrow3(O, w, C.b, 2.2)}
          {showW && showSum && arrow3(O, sum, C.sum, 2.4, true)}
          <GlowDot cx={proj(v).x} cy={proj(v).y} r={6} color={C.a} active label="v head" focusable />
          {showW && <GlowDot cx={proj(w).x} cy={proj(w).y} r={5.5} color={C.b} label="w head" focusable />}
          {showW && showSum && <GlowDot cx={proj(sum).x} cy={proj(sum).y} r={5} color={C.sum} label="v + w head" focusable />}
          <text x={proj(v).x + 10} y={proj(v).y - 10} className="fill-current font-mono text-[11px] font-semibold" style={{ fill: C.a }}>
            v
          </text>
        </svg>
      </div>
      <GkReadouts
        cols={5}
        items={[
          { label: "|v|", value: nfmt(mag, 3), color: C.a },
          { label: "|w|", value: showW ? nfmt(magW, 3) : "—", color: C.b },
          { label: "v · w", value: showW ? nfmt(dot, 2) : "—", color: C.sum },
          { label: "v + w", value: showW ? `(${nfmt(sum[0], 1)}, ${nfmt(sum[1], 1)}, ${nfmt(sum[2], 1)})` : "—" },
          { label: "direction cosines", value: mag > 0 ? `${nfmt(v[0] / mag, 2)}, ${nfmt(v[1] / mag, 2)}, ${nfmt(v[2] / mag, 2)}` : "—" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 10 · ScalarMultiplicationLab
// ---------------------------------------------------------------------------

export function ScalarMultiplicationLab({ title = "Scalar multiplication", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [x, setX] = useState(2);
  const [y, setY] = useState(1);
  const [k, setK] = useState(1.5);
  const mag = Math.hypot(x, y);
  const kv = { x: x * k, y: y * k };
  const magK = Math.hypot(kv.x, kv.y);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Scaling stretches the length, keeps the direction (and flips it through zero)."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`k\\,\\vec v = ${leadNum(k)}\\begin{pmatrix}${nfmt(x, 1)} \\\\ ${nfmt(y, 1)}\\end{pmatrix} = \\begin{pmatrix}${nfmt(kv.x, 2)} \\\\ ${nfmt(kv.y, 2)}\\end{pmatrix}`}
        note={k < 0 ? "k < 0: the vector flips" : k === 0 ? "k = 0: collapses to the origin" : "same direction, new length"}
      />
      <ParamGrid>
        <ParamRow label="vector x" tex="v_x" value={x} min={-4} max={4} step={0.25} onChange={setX} />
        <ParamRow label="vector y" tex="v_y" value={y} min={-4} max={4} step={0.25} onChange={setY} />
        <ParamRow label="scalar" tex="k" value={k} min={-3} max={3} step={0.1} onChange={setK} />
      </ParamGrid>
      <GkPlot xMin={-8} xMax={8} yMin={-6} yMax={6} xLabel="x" yLabel="y" aspect={1.35} grid="fine" ariaLabel={`Scalar multiplication of (${x}, ${y}) by ${k}`}>
        {(m) => (
          <>
            {/* angle-preservation guide: the line through v */}
            <line x1={m.toX(-8)} y1={m.toY(-8 * (y / (x || 1)))} x2={m.toX(8)} y2={m.toY(8 * (y / (x || 1)))} stroke={C.dim} strokeWidth={0.8} strokeDasharray="2 5" opacity={0.5} />
            {arrow(m, { x: 0, y: 0 }, { x, y }, C.a, 2.2)}
            {arrow(m, { x: 0, y: 0 }, kv, k < 0 ? C.bad : C.good, 2.6)}
            <GlowDot cx={m.toX(x)} cy={m.toY(y)} r={5} color={C.a} label={`v = (${nfmt(x, 1)}, ${nfmt(y, 1)})`} focusable />
            <GlowDot cx={m.toX(kv.x)} cy={m.toY(kv.y)} r={5.5} color={k < 0 ? C.bad : C.good} active label={`${nfmt(k, 2)}v = (${nfmt(kv.x, 2)}, ${nfmt(kv.y, 2)})`} focusable />
            <text x={m.toX(kv.x) + 10} y={m.toY(kv.y) - 10} className="fill-current font-mono text-[10.5px] font-semibold" style={{ fill: k < 0 ? C.bad : C.good }}>
              {nfmt(k, 2)}·v
            </text>
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "|v|", value: nfmt(mag, 2), color: C.a },
          { label: "|k·v|", value: nfmt(magK, 2), color: k < 0 ? C.bad : C.good },
          { label: "ratio |k·v| / |v|", value: `×${nfmt(Math.abs(k), 2)}` },
          { label: "direction", value: k < 0 ? "reversed (180°)" : k === 0 ? "undefined (zero vector)" : "unchanged" },
        ]}
      />
    </GkFrame>
  );
}

function leadNum(v: number) {
  return v < 0 ? `-${Math.abs(v).toFixed(2).replace(/\.?0+$/, "")}` : Math.abs(v).toFixed(2).replace(/\.?0+$/, "") || "0";
}

// ---------------------------------------------------------------------------
// 11 · MatrixVectorLab — a 2×2 matrix acting on the plane
// ---------------------------------------------------------------------------

const MAT_PRESETS: Array<{ name: string; m: [number, number, number, number] }> = [
  { name: "identity", m: [1, 0, 0, 1] },
  { name: "rotate 90°", m: [0, -1, 1, 0] },
  { name: "reflect y=x", m: [0, 1, 1, 0] },
  { name: "shear", m: [1, 1, 0, 1] },
  { name: "scale ×1.6", m: [1.6, 0, 0, 1.6] },
  { name: "project x", m: [1, 0, 0, 0] },
];

export function MatrixVectorLab({ title = "Matrices as transformations", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [mat, setMat] = useState<[number, number, number, number]>([1, 0.6, 0.3, 1.2]); // [a b; c d]
  const [a, b, c, d] = mat;
  const det = a * d - b * c;
  const inv = det !== 0 ? ([d / det, -b / det, -c / det, a / det] as [number, number, number, number]) : null;
  const T = (p: { x: number; y: number }) => ({ x: a * p.x + b * p.y, y: c * p.x + d * p.y });

  const gridLine = (fn: (t: number) => { x: number; y: number }, color: string, w = 0.7) => {
    const pts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const p = T(fn(-5 + (10 * i) / 40));
      if (p.x > -9 && p.x < 9 && p.y > -7 && p.y < 7) pts.push(`${pts.length ? "L" : "M"} ${fmtX(p.x)} ${fmtY(p.y)}`);
    }
    return pts.length > 1 ? <path d={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} opacity={0.5} /> : null;
  };
  const fmtX = (v: number) => v.toFixed(1);
  const fmtY = (v: number) => v.toFixed(1);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Edit the matrix: the grid, the basis vectors and the unit square move; det gives the area factor."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Seg
          value=""
          options={MAT_PRESETS.map((p) => ({ value: p.name, label: p.name }))}
          onChange={(name) => {
            const p = MAT_PRESETS.find((q) => q.name === name);
            if (p) setMat(p.m);
          }}
          label="Matrix presets"
        />
      }
    >
      <FormulaBar
        tex={`A = \\begin{pmatrix}${nfmt(a, 2)} & ${nfmt(b, 2)} \\\\ ${nfmt(c, 2)} & ${nfmt(d, 2)}\\end{pmatrix}\\qquad \\det A = ${nfmt(det, 3)}`}
        note={Math.abs(det) < 1e-9 ? "singular — the plane collapses" : det < 0 ? "negative det: orientation flips" : "area scales × " + nfmt(Math.abs(det), 2)}
      />
      <ParamGrid>
        <ParamRow label="a" tex="a" value={a} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([, bb, cc, dd]) => [v, bb, cc, dd])} />
        <ParamRow label="b" tex="b" value={b} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, , cc, dd]) => [aa, v, cc, dd])} />
        <ParamRow label="c" tex="c" value={c} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, bb, , dd]) => [aa, bb, v, dd])} />
        <ParamRow label="d" tex="d" value={d} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, bb, cc]) => [aa, bb, cc, v])} />
      </ParamGrid>
      <GkPlot xMin={-9} xMax={9} yMin={-7} yMax={7} xLabel="x" yLabel="y" aspect={1.3} grid="standard" ariaLabel={`Matrix transformation with determinant ${det}`}>
        {(m) => {
          const i1 = T({ x: 1, y: 0 });
          const i2 = T({ x: 0, y: 1 });
          return (
            <>
              {/* transformed grid */}
              {Array.from({ length: 11 }, (_, i) => -5 + i).map((g) => (
                <g key={`gx${g}`}>
                  {gridLine((t) => ({ x: t, y: g }), "#8189DF", g === 0 ? 1 : 0.55)}
                  {gridLine((t) => ({ x: g, y: t }), "#8189DF", g === 0 ? 1 : 0.55)}
                </g>
              ))}
              {/* unit square (image) */}
              <polygon
                points={`${m.toX(0)},${m.toY(0)} ${m.toX(i1.x)},${m.toY(i1.y)} ${m.toX(i1.x + i2.x)},${m.toY(i1.y + i2.y)} ${m.toX(i2.x)},${m.toY(i2.y)}`}
                fill={C.warn}
                opacity={mode === "screen" ? 0.2 : 0.18}
                stroke={C.warn}
                strokeWidth={1}
              />
              {/* basis vectors */}
              {arrow(m, { x: 0, y: 0 }, i1, C.a, 2.6)}
              {arrow(m, { x: 0, y: 0 }, i2, C.b, 2.6)}
              <text x={m.toX(i1.x) + 8} y={m.toY(i1.y) - 8} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.a }}>
                T(î)
              </text>
              <text x={m.toX(i2.x) + 8} y={m.toY(i2.y) - 8} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.b }}>
                T(ĵ)
              </text>
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "det A", value: nfmt(det, 3) },
          { label: "area of unit square", value: `${nfmt(Math.abs(det), 3)}` },
          { label: "orientation", value: det < 0 ? "flipped" : det > 0 ? "preserved" : "collapsed" },
          { label: "A⁻¹ exists", value: inv ? "yes (rank 2)" : "no — singular" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 12 · MatrixMultiplyLab — cell anatomy of C = A·B
// ---------------------------------------------------------------------------

/** One labelled matrix of cells. Hoisted out of MatrixMultiplyLab (UX-07,
 *  D5): a component defined during render remounts on every parent render
 *  (react-hooks/static-components); a module-level component is stable. */
function MatrixView({
  M,
  color,
  highlightRow,
  highlightCol,
  onCell,
  onLeave,
  label: _label,
}: {
  M: number[][];
  color: string;
  highlightRow?: number | null;
  highlightCol?: number | null;
  onCell?: (i: number, j: number) => void;
  onLeave?: () => void;
  label: string;
}) {
  return (
    <g>
      {M.map((row, i) =>
        row.map((v, j) => {
          const on = highlightRow === i || highlightCol === j;
          return (
            <g
              key={`${i}${j}`}
              transform={`translate(${j * 48},${i * 42})`}
              style={{ cursor: onCell ? "pointer" : "default" }}
              onPointerEnter={onCell ? () => onCell(i, j) : undefined}
              onPointerLeave={onLeave}
            >
              <rect width={44} height={38} rx={5} fill={`color-mix(in srgb, ${color} ${on ? 30 : 12}%, #10131D)`} stroke={color} strokeWidth={on ? 1.8 : 0.9} />
              <text x={22} y={24} textAnchor="middle" className="fill-current font-mono text-[12px] font-semibold tabular" style={{ fill: "#E7E9F2" }}>
                {nfmt(v, 1)}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
}

export function MatrixMultiplyLab({ title = "Matrix multiplication", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [A, setA] = useState<number[][]>([
    [2, 1, 0],
    [1, 3, 1],
  ]);
  const [B, setB] = useState<number[][]>([
    [1, 0],
    [2, 1],
    [0, 1],
  ]);
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);

  const Cm = useMemo(() => A.map((row, i) => B[0].map((_, j) => row.reduce((s, v, k) => s + v * B[k][j], 0))), [A, B]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Hover any cell of C: its row of A and column of B light up — the dot product, spelled out."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`\\underbrace{\\begin{pmatrix}${A.map((r) => r.map((v) => nfmt(v, 0)).join(" & ")).join(" \\\\ ")}\\end{pmatrix}}_{2\\times 3}
\\;\\cdot\\;
\\underbrace{\\begin{pmatrix}${B.map((r) => r.map((v) => nfmt(v, 0)).join(" & ")).join(" \\\\ ")}\\end{pmatrix}}_{3\\times 2}
\\;=\\;
\\begin{pmatrix}${Cm.map((r) => r.map((v) => nfmt(v, 0)).join(" & ")).join(" \\\\ ")}\\end{pmatrix}`}
        note="(2×3)·(3×2) → 2×2 — inner dimensions must match"
      />
      <div className="gk-scroll gk-screen relative">
        <svg viewBox="0 0 680 300" role="img" aria-label="Matrix multiplication anatomy" style={{ width: "100%", height: "auto", display: "block" }}>
          <text x={40} y={28} className="fill-current font-mono text-[13px] font-bold" style={{ fill: "#9AA3B5" }}>A</text>
          <g transform="translate(40, 44)">
            <MatrixView M={A} color={C.a} highlightRow={hover?.i ?? null} onCell={(i) => setHover({ i, j: hover?.j ?? 0 })} onLeave={() => setHover(null)} label="A" />
          </g>
          <text x={250} y={28} className="fill-current font-mono text-[13px] font-bold" style={{ fill: "#9AA3B5" }}>B</text>
          <g transform="translate(250, 44)">
            <MatrixView M={B} color={C.b} highlightCol={hover?.j ?? null} onCell={(_, j) => setHover({ i: hover?.i ?? 0, j })} onLeave={() => setHover(null)} label="B" />
          </g>
          <text x={430} y={28} className="fill-current font-mono text-[13px] font-bold" style={{ fill: "#9AA3B5" }}>C = A·B</text>
          <g transform="translate(430, 44)">
            <MatrixView M={Cm} color={C.sum} highlightRow={-1} onCell={(i, j) => setHover({ i, j })} onLeave={() => setHover(null)} label="C" />
          </g>
          {/* cell highlight overlay for C */}
          {hover && (
            <g transform={`translate(${430 + hover.j * 48},${44 + hover.i * 42})`}>
              <rect width={44} height={38} rx={5} fill="none" stroke="#E7E9F2" strokeWidth={2} />
            </g>
          )}
          {/* the dot-product sentence */}
          {hover && (
            <g transform="translate(40, 240)">
              <rect width={600} height={44} rx={8} fill="color-mix(in srgb, #A98BDF 12%, #10131D)" stroke="color-mix(in srgb, #A98BDF 40%, transparent)" />
              <text x={300} y={20} textAnchor="middle" className="fill-current font-mono text-[12px]" style={{ fill: "#D9CDEF" }}>
                C{hover.i + 1}{hover.j + 1} = ( {A[hover.i].map((v) => nfmt(v, 0)).join(" , ")} ) · ( {B.map((r) => nfmt(r[hover.j], 0)).join(" , ")} )
              </text>
              <text x={300} y={36} textAnchor="middle" className="fill-current font-mono text-[12px] font-bold" style={{ fill: "#E7E9F2" }}>
                = {A[hover.i].map((v, k) => `${nfmt(v, 0)}·${nfmt(B[k][hover.j], 0)}`).join(" + ")} = {nfmt(Cm[hover.i][hover.j], 1)}
              </text>
            </g>
          )}
        </svg>
      </div>
      <GkReadouts
        cols={4}
        items={[
          { label: "shape of A", value: `${A.length}×${A[0].length}` },
          { label: "shape of B", value: `${B.length}×${B[0].length}` },
          { label: "shape of C", value: `${Cm.length}×${Cm[0].length}` },
          { label: "multiply defined?", value: A[0].length === B.length ? "yes — inner dims match" : "no — undefined" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 13 · TransformationComposer — rotate, scale, shear, translate
// ---------------------------------------------------------------------------

const SHAPES = {
  square: { label: "unit square", pts: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }] },
  F: { label: "letter F", pts: [{ x: 0, y: 0 }, { x: 0.7, y: 0 }, { x: 0.7, y: 0.25 }, { x: 0.3, y: 0.25 }, { x: 0.3, y: 0.45 }, { x: 0.6, y: 0.45 }, { x: 0.6, y: 0.7 }, { x: 0.3, y: 0.7 }, { x: 0.3, y: 1 }, { x: 0, y: 1 }] },
  triangle: { label: "triangle", pts: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.4, y: 1 }] },
} as const;
type ShapeKey = keyof typeof SHAPES;

export function TransformationComposer({ title = "Geometric transformations", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [shape, setShape] = useState<ShapeKey>("F");
  const [theta, setTheta] = useState(24);
  const [sx, setSx] = useState(1.2);
  const [sy, setSy] = useState(1);
  const [shear, setShear] = useState(0.3);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);

  const th = (theta * Math.PI) / 180;
  // composite affine: T(translate) · Shear · Scale · Rotate
  const R = [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]] as const;
  const S = [[sx, 0], [0, sy]] as const;
  const H = [[1, shear], [0, 1]] as const;
  // M = H·S·R  (row-major 2×2), then translate
  const M = [
    [H[0][0] * S[0][0] * R[0][0] + H[0][1] * S[1][1] * R[1][0], H[0][0] * S[0][0] * R[0][1] + H[0][1] * S[1][1] * R[1][1]],
    [H[1][0] * S[0][0] * R[0][0] + H[1][1] * S[1][1] * R[1][0], H[1][0] * S[0][0] * R[0][1] + H[1][1] * S[1][1] * R[1][1]],
  ];
  const apply = (p: { x: number; y: number }) => ({
    x: M[0][0] * p.x + M[0][1] * p.y + tx,
    y: M[1][0] * p.x + M[1][1] * p.y + ty,
  });
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Compose rotation, scaling, shear and translation — the affine matrix updates underneath."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
      toolbar={<Seg value={shape} options={(Object.keys(SHAPES) as ShapeKey[]).map((k) => ({ value: k, label: SHAPES[k].label }))} onChange={setShape} label="Shape" />}
    >
      <FormulaBar
        tex={`M = \\begin{pmatrix}${nfmt(M[0][0], 2)} & ${nfmt(M[0][1], 2)} \\\\ ${nfmt(M[1][0], 2)} & ${nfmt(M[1][1], 2)}\\end{pmatrix},\\;\\; \\vec t = \\begin{pmatrix}${nfmt(tx, 1)} \\\\ ${nfmt(ty, 1)}\\end{pmatrix}`}
        note={`det = ${nfmt(det, 2)} · rotation ${nfmt(theta, 0)}°`}
      />
      <ParamGrid>
        <ParamRow label="rotate" tex="\\theta" value={theta} min={0} max={360} step={1} digits={0} onChange={setTheta} />
        <ParamRow label="scale x" tex="s_x" value={sx} min={0.2} max={2.5} step={0.05} onChange={setSx} />
        <ParamRow label="scale y" tex="s_y" value={sy} min={0.2} max={2.5} step={0.05} onChange={setSy} />
        <ParamRow label="shear" tex="k" value={shear} min={-1.5} max={1.5} step={0.05} onChange={setShear} />
        <ParamRow label="translate x" tex="t_x" value={tx} min={-3} max={3} step={0.25} onChange={setTx} />
        <ParamRow label="translate y" tex="t_y" value={ty} min={-3} max={3} step={0.25} onChange={setTy} />
      </ParamGrid>
      <GkPlot xMin={-4} xMax={4} yMin={-3.5} yMax={3.5} xLabel="x" yLabel="y" aspect={1.25} grid="fine" ariaLabel="Geometric transformation composer">
        {(m) => (
          <>
            {/* original ghost */}
            <polygon
              points={SHAPES[shape].pts.map((p) => `${m.toX(p.x)},${m.toY(p.y)}`).join(" ")}
              fill="none"
              stroke={C.dim}
              strokeWidth={1.2}
              strokeDasharray="5 4"
              opacity={0.6}
            />
            {/* transformed */}
            <polygon
              points={SHAPES[shape].pts.map((p) => {
                const q = apply(p);
                return `${m.toX(q.x)},${m.toY(q.y)}`;
              }).join(" ")}
              fill={`color-mix(in srgb, ${C.a} 26%, transparent)`}
              stroke={C.a}
              strokeWidth={2.2}
              className="gk-sweep"
            />
            {/* corner mapping arrows for two anchors */}
            {[SHAPES[shape].pts[1], SHAPES[shape].pts[SHAPES[shape].pts.length - 1]].map((p, i) => {
              const q = apply(p);
              return (
                <line
                  key={i}
                  x1={m.toX(p.x)}
                  y1={m.toY(p.y)}
                  x2={m.toX(q.x)}
                  y2={m.toY(q.y)}
                  stroke={C.sum}
                  strokeWidth={1.2}
                  strokeDasharray="3 3"
                  opacity={0.8}
                />
              );
            })}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "rotation θ", value: `${nfmt(theta, 0)}°` },
          { label: "det of linear part", value: nfmt(det, 3) },
          { label: "orientation", value: det < 0 ? "mirrored" : "preserved" },
          { label: "affine?", value: "yes — linear M + translation t" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 14 · EigenExplorer — eigenvectors and eigenvalues, live
// ---------------------------------------------------------------------------

const EIGEN_PRESETS: Array<{ name: string; m: [number, number, number, number]; note: string }> = [
  { name: "shear", m: [1, 1, 0, 1], note: "one eigendirection survives a shear" },
  { name: "stretch", m: [2, 0, 0, 0.5], note: "axis-aligned eigenvectors" },
  { name: "rotate 90°", m: [0, -1, 1, 0], note: "pure rotation: no real eigenvectors" },
  { name: "saddle", m: [1.5, 0.5, 0.5, 0.5], note: "one stretching, one shrinking direction" },
];

export function EigenExplorer({ title = "Eigenvectors & eigenvalues", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [mat, setMat] = useState<[number, number, number, number]>([1.5, 0.5, 0.5, 0.5]);
  const [a, b, c, d] = mat;

  // closed-form eigenvalues of the 2×2
  const tr = a + d;
  const det = a * d - b * c;
  const disc = (tr * tr) / 4 - det;
  const eigen: { real: boolean; values: [number, number]; vectors?: [{ x: number; y: number }, { x: number; y: number }] } = (() => {
    if (disc >= -1e-12) {
      const discSafe = Math.max(disc, 0);
      const l1 = tr / 2 + Math.sqrt(discSafe);
      const l2 = tr / 2 - Math.sqrt(discSafe);
      // eigenvector of λ for [[a,b],[c,d]]: (b, λ−a) or (λ−d, c), pick the longer
      const vec = (l: number) => {
        const v1 = { x: b, y: l - a };
        const v2 = { x: l - d, y: c };
        const pick = Math.hypot(v1.x, v1.y) >= Math.hypot(v2.x, v2.y) ? v1 : v2;
        const L = Math.hypot(pick.x, pick.y) || 1;
        return { x: pick.x / L, y: pick.y / L };
      };
      return { real: true, values: [l1, l2], vectors: [vec(l1), vec(l2)] };
    }
    return { real: false, values: [tr / 2, Math.sqrt(-disc)] }; // [real part, imag part]
  })();

  const T = (p: { x: number; y: number }) => ({ x: a * p.x + b * p.y, y: c * p.x + d * p.y });

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Eigen-directions are the arrows a matrix refuses to turn — computed from the characteristic polynomial."}
      eyebrow="Linear algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Seg
          value=""
          options={EIGEN_PRESETS.map((p) => ({ value: p.name, label: p.name }))}
          onChange={(name) => {
            const p = EIGEN_PRESETS.find((q) => q.name === name);
            if (p) setMat(p.m);
          }}
          label="Eigen presets"
        />
      }
    >
      <FormulaBar
        tex={`\\det(A - \\lambda I) = \\lambda^2 - ${nfmt(tr, 2)}\\lambda + ${nfmt(det, 2)} = 0 \\;\\Rightarrow\\; ${eigen.real ? `\\lambda_1 = ${nfmt(eigen.values[0], 3)},\\; \\lambda_2 = ${nfmt(eigen.values[1], 3)}` : `\\lambda = ${nfmt(eigen.values[0], 2)} \\pm ${nfmt(eigen.values[1], 2)}\\,i`}`}
        note={eigen.real ? "real eigenvalues — real eigendirections exist" : "complex pair — the matrix rotates"}
      />
      <ParamGrid>
        <ParamRow label="a" tex="a" value={a} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([, bb, cc, dd]) => [v, bb, cc, dd])} />
        <ParamRow label="b" tex="b" value={b} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, , cc, dd]) => [aa, v, cc, dd])} />
        <ParamRow label="c" tex="c" value={c} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, bb, , dd]) => [aa, bb, v, dd])} />
        <ParamRow label="d" tex="d" value={d} min={-2.5} max={2.5} step={0.1} onChange={(v) => setMat(([aa, bb, cc]) => [aa, bb, cc, v])} />
      </ParamGrid>
      <GkPlot xMin={-7} xMax={7} yMin={-5} yMax={5} xLabel="x" yLabel="y" aspect={1.3} grid="standard" ariaLabel="Eigenvalue explorer">
        {(m) => {
          const eigColors = [C.good, C.warn];
          return (
            <>
              {/* image of the unit circle (ellipse) under A */}
              <path
                d={Array.from({ length: 73 }, (_, i) => {
                  const t = (i / 72) * Math.PI * 2;
                  const p = T({ x: Math.cos(t), y: Math.sin(t) });
                  return `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`;
                }).join(" ") + " Z"}
                fill={`color-mix(in srgb, ${C.b} 10%, transparent)`}
                stroke={C.b}
                strokeWidth={1.3}
                strokeDasharray="4 3"
                opacity={0.8}
              />
              <circle cx={m.toX(0)} cy={m.toY(0)} r={m.toX(1) - m.toX(0)} fill="none" stroke={C.dim} strokeWidth={0.8} opacity={0.35} />
              {eigen.real && eigen.vectors && Math.abs(eigen.values[0] - eigen.values[1]) > 1e-6 && (
                <>
                  {eigen.vectors.map((v, i) => {
                    const L = 3.2;
                    const p = { x: v.x * L, y: v.y * L };
                    const isStretching = Math.abs(eigen.values[i]) > 1;
                    return (
                      <g key={i}>
                        <line x1={m.toX(-p.x)} y1={m.toY(-p.y)} x2={m.toX(p.x)} y2={m.toY(p.y)} stroke={eigColors[i]} strokeWidth={2.2} opacity={0.9} />
                        {arrow(m, { x: 0, y: 0 }, p, eigColors[i], 2.6)}
                        <text x={m.toX(p.x) + 8} y={m.toY(p.y) - 6} className="fill-current font-mono text-[10px] font-bold" style={{ fill: eigColors[i] }}>
                          λ{nfmt(eigen.values[i], 2)} {isStretching ? "↗ stretch" : "↘ shrink"}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}
              {!eigen.real && (
                <text x={m.toX(0) - 130} y={m.toY(0) + 4} className="fill-current text-[11px] font-semibold" style={{ fill: C.bad }}>
                  no real eigendirections — every vector turns
                </text>
              )}
              {eigen.real && eigen.vectors && Math.abs(eigen.values[0] - eigen.values[1]) <= 1e-6 && (
                <text x={m.toX(0) - 150} y={m.toY(0) + 4} className="fill-current text-[11px] font-semibold" style={{ fill: C.warn }}>
                  repeated eigenvalue — every direction is eigen
                </text>
              )}
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "trace", value: nfmt(tr, 2) },
          { label: "determinant", value: nfmt(det, 2) },
          { label: "eigenvalues", value: eigen.real ? `${nfmt(eigen.values[0], 3)}, ${nfmt(eigen.values[1], 3)}` : "complex pair" },
          { label: "type", value: !eigen.real ? "rotation-like" : det < 0 ? "saddle (one flips)" : Math.abs(eigen.values[0] - eigen.values[1]) < 1e-6 ? "isotropic" : "two distinct directions" },
        ]}
      />
    </GkFrame>
  );
}
