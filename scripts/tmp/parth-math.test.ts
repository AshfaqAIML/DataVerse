import { describe, expect, test } from "bun:test";
import {
  hexbinBin,
  hexbinNy,
  hexagonVertices,
  marchingSquares,
  surfaceGrid,
  surfaceZ,
  polarScreenAngle,
  polarToCartesian,
  vectorField,
  rk2Streamline,
  areaFractionAbove,
} from "@/lib/mplcourse/types";

/* The 24 pinned points (rng default_rng(42).uniform(-3, 3, 24) each),
 * extracted at full precision from the pinned build. */
const HEXBIN_POINTS: Array<[number, number]> = [
  [1.64373629133578, 1.670300982442571],
  [-0.3667293614876863, -1.8321677528881946],
  [2.151587519468295, -0.19967397763779493],
  [1.1842081743561836, -2.7371774052766273],
  [-2.434935912674103, -2.0742630475947132],
  [2.853734109820536, 1.0982937194547278],
  [1.5668382119421178, 1.468572935446903],
  [1.7163858316617233, 2.8050583946052603],
  [-2.2313182039467248, -1.0450478511710883],
  [-0.2976843726265974, -0.7772417637907867],
  [-0.7752118546045126, -0.1826651323451527],
  [2.5605899330916113, -1.8631718454942858],
  [0.8631907204839875, -2.22047096798717],
  [1.9365696796249798, -0.1457704426443973],
  [-0.33951480703601344, -1.6385439056946953],
  [-1.6365676692913387, 1.0188839680950625],
  [0.3275087220950086, -0.3770884867660156],
  [-2.6170964633749483, 1.9960691763470244],
  [1.9657870319554922, 1.2015906120134945],
  [0.7899863947323889, -1.1258001517077536],
  [1.5485264405122425, 1.9935588083712066],
  [-0.87284419122079, 1.828586144980811],
  [2.824188146369419, -0.6751297258189535],
  [2.3587267279331865, -1.2700313764185354],
];

/* The pinned build's answer: 13 cells (center, count), sorted. */
const EXPECTED_HEXBIN_CELLS: Array<[number, number, number]> = [
  [1.5, -3.0, 1],
  [-2.25, -1.5, 2],
  [-0.75, -1.5, 2],
  [0.75, -1.5, 2],
  [2.25, -1.5, 2],
  [-1.5, 0.0, 1],
  [0.0, 0.0, 2],
  [1.5, 0.0, 2],
  [3.0, 0.0, 1],
  [-2.25, 1.5, 2],
  [-0.75, 1.5, 1],
  [2.25, 1.5, 5],
  [1.5, 3.0, 1],
];

describe("hexbin port parity", () => {
  test("ny = int(nx / sqrt(3))", () => {
    expect(hexbinNy(4)).toBe(2);
    expect(hexbinNy(10)).toBe(5);
    expect(hexbinNy(100)).toBe(57);
  });

  test("the 24 pinned points reproduce the build's 13 cells and counts", () => {
    const cells = hexbinBin(HEXBIN_POINTS, 4, { xmin: -3, xmax: 3, ymin: -3, ymax: 3 });
    expect(cells.length).toBe(13);
    const got = cells
      .map((c) => [c.cx, c.cy, c.count] as [number, number, number])
      .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (let i = 0; i < 13; i++) {
      expect(Math.abs(got[i][0] - EXPECTED_HEXBIN_CELLS[i][0])).toBeLessThan(1e-6);
      expect(Math.abs(got[i][1] - EXPECTED_HEXBIN_CELLS[i][1])).toBeLessThan(1e-6);
      expect(got[i][2]).toBe(EXPECTED_HEXBIN_CELLS[i][2]);
    }
    // every point is counted exactly once
    expect(cells.reduce((s, c) => s + c.count, 0)).toBe(24);
  });

  test("hexagon shape matches the build's PolyCollection vertex list", () => {
    const v = hexagonVertices(0, 0, 1.5, 3);
    // pointy-top: width 1.5 (right edge x=+0.75), height 2 (top point y=+1)
    expect(v.map((p) => p[0])).toEqual([0.75, 0.75, 0, -0.75, -0.75, 0]);
    expect(v.map((p) => p[1])).toEqual([-0.5, 0.5, 1, 0.5, -0.5, -1]);
  });
});

describe("marching squares parity", () => {
  const grid = surfaceGrid("waves", -2, 2, 41);

  test("waves at level 0: 3 segments, 131 points (the build's counts)", () => {
    const lines = marchingSquares(grid.xs, grid.ys, grid.Z, 0);
    expect(lines.length).toBe(3);
    const pts = lines.reduce((s, l) => s + l.length, 0);
    expect(pts).toBe(131);
  });

  test("waves crossings match the build's anchors to 1e-6", () => {
    const lines = marchingSquares(grid.xs, grid.ys, grid.Z, 0);
    const crossAt = (target: number) => {
      const hits: number[] = [];
      for (const l of lines) {
        for (let k = 0; k < l.length - 1; k++) {
          const [x0, y0] = l[k];
          const [x1, y1] = l[k + 1];
          if ((x0 - target) * (x1 - target) < 0) {
            const t = (target - x0) / (x1 - x0);
            hits.push(y0 + t * (y1 - y0));
          }
        }
      }
      return hits.sort((a, b) => a - b);
    };
    // anchors sit at mid-column positions (never exactly on a grid
    // column, where vertex micro-offsets make straddling fragile)
    expect(crossAt(-1.45).map((v) => +v.toFixed(6))).toEqual([-1.661067, 1.661067]);
    expect(crossAt(-0.55).map((v) => +v.toFixed(6))).toEqual([-1.510973, 1.510973]);
    expect(crossAt(-0.35).map((v) => +v.toFixed(6))).toEqual([-1.467446, 1.467446]);
    expect(crossAt(0.65).map((v) => +v.toFixed(6))).toEqual([-1.649787, 1.649787]);
    expect(crossAt(1.35).map((v) => +v.toFixed(6))).toEqual([-1.730652, 1.730652]);
  });

  test("peaks at levels 0.4/0.8/1.2: 1/2/2 segments, 139/114/50 points", () => {
    const g = surfaceGrid("peaks", -2, 2, 41);
    for (const [level, nSeg, nPts] of [
      [0.4, 1, 139],
      [0.8, 2, 114],
      [1.2, 2, 50],
    ] as const) {
      const lines = marchingSquares(g.xs, g.ys, g.Z, level);
      expect(lines.length).toBe(nSeg);
      expect(lines.reduce((s, l) => s + l.length, 0)).toBe(nPts);
      // every vertex matches the build's own linear-interpolation error
      // (Python's max|f-L| at these levels: 0.00211, 0.00185, 0.00418)
      const bounds: Record<number, number> = { 0.4: 0.0022, 0.8: 0.002, 1.2: 0.0043 };
      for (const l of lines) {
        for (const [x, y] of l) {
          expect(Math.abs(surfaceZ("peaks", x, y) - level)).toBeLessThan(bounds[level]);
        }
      }
    }
  });

  test("no grid corner hits the level exactly (algorithm precondition)", () => {
    for (const kind of ["peaks", "waves"] as const) {
      const g = surfaceGrid(kind, -2, 2, 41);
      for (const level of [0, 0.4, 0.8, 1.2]) {
        for (const row of g.Z) for (const z of row) expect(z === level).toBe(false);
      }
    }
  });

  test("area fraction above is a proper fraction and monotone in the level", () => {
    const g = surfaceGrid("peaks", -2, 2, 41);
    const f1 = areaFractionAbove(g.Z, 0.4);
    const f2 = areaFractionAbove(g.Z, 0.8);
    const f3 = areaFractionAbove(g.Z, 1.2);
    expect(f1).toBeGreaterThan(f2);
    expect(f2).toBeGreaterThan(f3);
    expect(f3).toBeGreaterThan(0);
    expect(f1).toBeLessThan(1);
  });
});

describe("polar screen mapping parity", () => {
  test("screen angle = zero + direction * theta (verified against transData)", () => {
    expect(polarScreenAngle(30, "E", 0, 1)).toBe(30);
    expect(polarScreenAngle(30, "N", 0, 1)).toBe(120);
    expect(polarScreenAngle(30, "W", 0, 1)).toBe(210);
    expect(polarScreenAngle(30, "S", 0, 1)).toBe(300);
    expect(polarScreenAngle(30, "N", 0, -1)).toBe(60);
    expect(polarScreenAngle(30, "E", 0, -1)).toBe(330);
    expect(polarScreenAngle(30, "N", 45, 1)).toBe(165);
    // negative results wrap into [0, 360)
    expect(polarScreenAngle(120, "E", 0, -1)).toBe(240);
  });

  test("Cartesian mapping is the raw formula (never rotated by zero/direction)", () => {
    const { x, y } = polarToCartesian(30, 1);
    expect(x).toBeCloseTo(0.866025, 6);
    expect(y).toBeCloseTo(0.5, 6);
    const r2 = polarToCartesian(30, 2);
    expect(r2.x).toBeCloseTo(1.732051, 6);
    expect(r2.y).toBeCloseTo(1.0, 6);
  });
});

describe("vector field + streamline invariants", () => {
  test("field formulas at sample points", () => {
    expect(vectorField("rotation", 0, 1)).toEqual({ u: -1, v: 0 });
    expect(vectorField("source", 2, 0)).toEqual({ u: 2, v: 0 });
    expect(vectorField("saddle", 1, 1)).toEqual({ u: 1, v: -1 });
    expect(vectorField("shear", 2, 3)).toEqual({ u: 3, v: 0 });
  });

  test("rotation streamlines stay on their circle (radius preserved to RK2 accuracy)", () => {
    const pts = rk2Streamline("rotation", { x: 1.2, y: 0 }, { xmin: -2, xmax: 2, ymin: -2, ymax: 2 });
    expect(pts.length).toBeGreaterThan(50);
    // RK2's global error on a circle is O(h^2 * arc): ~1e-5 for these
    // settings — 0.001% of the radius, i.e. visually and numerically a
    // circle, but not bit-exact the way the source field is.
    for (const [x, y] of pts) {
      expect(Math.abs(Math.hypot(x, y) - 1.2)).toBeLessThan(5e-5);
    }
    // closed orbit ends back near the start
    const [lx, ly] = pts[pts.length - 1];
    expect(Math.hypot(lx - 1.2, ly)).toBeLessThan(0.05);
  });

  test("source streamlines stay radial (angle preserved)", () => {
    const pts = rk2Streamline("source", { x: 1, y: 1 }, { xmin: -2, xmax: 2, ymin: -2, ymax: 2 });
    expect(pts.length).toBeGreaterThan(10);
    for (const [x, y] of pts) {
      expect(Math.abs(Math.atan2(y, x) - Math.PI / 4)).toBeLessThan(1e-9);
    }
  });

  test("shear streamlines keep y exactly constant and drift at speed y", () => {
    const pts = rk2Streamline("shear", { x: -1.5, y: 1.5 }, { xmin: -2, xmax: 2, ymin: -2, ymax: 2 });
    expect(pts.length).toBeGreaterThan(10);
    for (const [x, y] of pts) {
      expect(y).toBe(1.5); // v = 0: the streamline never leaves its height
    }
    const [fx] = pts[pts.length - 1];
    expect(fx).toBeGreaterThan(-1.5); // moved at speed u = y = 1.5
  });

  test("streamlines stop at the domain boundary", () => {
    const pts = rk2Streamline("saddle", { x: 0.01, y: 1.5 }, { xmin: -2, xmax: 2, ymin: -2, ymax: 2 });
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(-2);
      expect(x).toBeLessThanOrEqual(2);
      expect(y).toBeGreaterThanOrEqual(-2);
      expect(y).toBeLessThanOrEqual(2);
    }
  });
});
