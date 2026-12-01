import { marchingSquares, surfaceGrid } from "@/lib/mplcourse/types";

const g = surfaceGrid("waves", -2, 2, 41);
const lines = marchingSquares(g.xs, g.ys, g.Z, 0);
console.log("segments:", lines.length, "points:", lines.reduce((s, l) => s + l.length, 0));

const crossAt = (target: number) => {
  const hits: number[] = [];
  for (const l of lines) {
    for (let k = 0; k < l.length - 1; k++) {
      const [x0, y0] = l[k];
      const [x1, y1] = l[k + 1];
      if ((x0 - target) * (x1 - target) < 0) {
        const t = (target - x0) / (x1 - x0);
        hits.push(+(y0 + t * (y1 - y0)).toFixed(6));
      }
    }
  }
  return hits.sort((a, b) => a - b);
};
for (const t of [-1.5, -0.4, 0.6, 1.4]) {
  console.log(`x=${t}:`, crossAt(t));
}
// print each line's bounding box to understand the 3 curves
for (const [i, l] of lines.entries()) {
  const xs = l.map((p) => p[0]);
  const ys = l.map((p) => p[1]);
  console.log(`line ${i}: n=${l.length} x[${xs.reduce((a, b) => Math.min(a, b), 9).toFixed(2)},${xs.reduce((a, b) => Math.max(a, b), -9).toFixed(2)}] y[${ys.reduce((a, b) => Math.min(a, b), 9).toFixed(2)},${ys.reduce((a, b) => Math.max(a, b), -9).toFixed(2)}] closed=${l[0][0] === l[l.length - 1][0] && l[0][1] === l[l.length - 1][1]}`);
}
