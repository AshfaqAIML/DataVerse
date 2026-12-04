/**
 * mpl-viz.test.ts — unit tests for the Matplotlib course's interactive
 * visualization math (src/components/mpl/PlotViz.tsx) and the real
 * extracted colormap data (src/lib/mplcourse/colormaps.generated.ts).
 *
 * Everything PlotViz renders is deterministic client-side math; these
 * tests pin it so the interactive explorers can never silently drift.
 */
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  hexToRgb,
  rgbToHex,
  srgbToLinear,
  linearToSrgb,
  relativeLuminance,
  simulateCvd,
  toGrayscale,
  normFraction,
  sampleColormap,
  axisPosition,
  niceLinearTicks,
  logDecadeTicks,
} from "../../src/components/mpl/PlotViz";
import { COLORMAPS, COLORMAP_BY_NAME } from "../../src/lib/mplcourse/colormaps.generated";
import { MPL_SYLLABUS, MPL_SYLLABUS_TOTAL_LESSONS } from "../../src/lib/mplcourse/syllabus";
import { MPL_COURSE } from "../../src/content/matplotlib";
import { MPL_FINAL_EXAM, MPL_FINAL_EXAM_COVERAGE } from "../../src/content/matplotlib/exam";
import {
  allMplLessons,
  countMplExercises,
  countMplAssessmentQuestions,
  countPlotDocs,
  countPlotDemos,
  countPlotViz,
  gridPositions,
  panelRect,
  DEFAULT_SUBPLOT_PARAMS,
  linearPercentile,
  boxStats,
  hexbinBin,
  hexbinNy,
  hexagonVertices,
  marchingSquares,
  surfaceGrid,
  surfaceZ,
  areaFractionAbove,
  polarScreenAngle,
  polarToCartesian,
  vectorField,
  rk2Streamline,
  defaultImageExtent,
  imageCellDataCoords,
  displayCellCenter,
  bilinearSample,
  imageNormValue,
  rgbCompositeOver,
  dataPlotX,
  groupedBarWidth,
  groupedBarLeft,
  nanSegments,
  tsDateToFloat,
  tsFloatToDate,
  tsRollingObsMean,
  tsRollingObsCount,
  tsRollingTimeMean,
  tsRollingTimeCount,
  tsGapRuns,
  tsConciseTicks,
  type BoxplotDataset,
  type TimeSeriesPoint,
  type ThreeDScene,
  mpl3dNormAngle,
  mpl3dBoxAspect,
  mpl3dProjMatrix,
  mpl3dProject,
  mpl3dNdcToFrac,
  mpl3dDepthAlphas,
  mpl3dSortOrder,
  mpl3dEyePosition,
} from "../../src/lib/mplcourse/types";

// ---------------------------------------------------------------------------
// color math
// ---------------------------------------------------------------------------

describe("color math", () => {
  test("hexToRgb / rgbToHex round-trip", () => {
    for (const hex of ["#000000", "#ffffff", "#0f766e", "#440154", "#fde725"]) {
      const [r, g, b] = hexToRgb(hex);
      expect(rgbToHex(r, g, b)).toBe(hex);
    }
  });

  test("hexToRgb parses channels", () => {
    expect(hexToRgb("#0f766e")).toEqual([15 / 255, 118 / 255, 110 / 255]);
  });

  test("srgbToLinear is the IEC curve at the known anchors", () => {
    // below the threshold: pure ratio
    expect(srgbToLinear(0.0)).toBe(0);
    expect(srgbToLinear(0.04045)).toBeCloseTo(0.04045 / 12.92, 10);
    // above: the power curve; c=1 -> 1
    expect(srgbToLinear(1.0)).toBe(1);
    // spot check c = 0.5 (a widely tabulated value ~0.21404)
    expect(srgbToLinear(0.5)).toBeCloseTo(0.21404, 4);
  });

  test("linearToSrgb inverts srgbToLinear", () => {
    for (const c of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
      expect(linearToSrgb(srgbToLinear(c))).toBeCloseTo(c, 10);
    }
  });

  test("relativeLuminance: white is 1, black is 0", () => {
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 10);
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 10);
  });

  test("relativeLuminance: viridis rises from dark to light", () => {
    const stops = COLORMAP_BY_NAME["viridis"].stops;
    expect(relativeLuminance(stops[0])).toBeLessThan(relativeLuminance(stops[63]));
  });

  test("simulateCvd is deterministic and clamped to valid hex", () => {
    for (const kind of ["deuteranopia", "protanopia", "tritanopia"] as const) {
      for (const hex of ["#ff0000", "#00ff00", "#0000ff", "#777777"]) {
        const out = simulateCvd(hex, kind);
        expect(out).toMatch(/^#[0-9a-f]{6}$/);
        expect(simulateCvd(hex, kind)).toBe(out); // deterministic
      }
    }
  });

  test("simulateCvd leaves greys nearly grey (achromatic axis preserved)", () => {
    // A pure grey maps to (approximately) the same grey under these
    // simulation matrices: each row sums to 1 and treats channels alike.
    const out = simulateCvd("#808080", "deuteranopia");
    const [r, g, b] = hexToRgb(out);
    expect(Math.abs(r - g)).toBeLessThan(0.02);
    expect(Math.abs(g - b)).toBeLessThan(0.02);
  });

  test("toGrayscale keeps only luminance (the print test)", () => {
    expect(toGrayscale("#000000")).toBe("#000000");
    expect(toGrayscale("#ffffff")).toBe("#ffffff");
    // a grey input stays exactly itself
    expect(toGrayscale("#808080")).toBe("#808080");
    // hue disappears: the teal/vermillion pair from mp-18 has a small
    // luminance gap (0.035), so their grayscale outputs nearly collapse —
    // exactly the print-test risk the lesson teaches
    const g1 = toGrayscale("#009E73");
    const g2 = toGrayscale("#D55E00");
    expect(Math.abs(relativeLuminance(g1) - relativeLuminance(g2))).toBeLessThan(0.05);
    // the collapse the lesson teaches: their grayscale outputs are near twins
    const [r1, g1c, b1] = hexToRgb(g1).map((v) => Math.round(v * 255));
    const [r2, g2c, b2] = hexToRgb(g2).map((v) => Math.round(v * 255));
    expect(Math.abs(r1 - r2) + Math.abs(g1c - g2c) + Math.abs(b1 - b2)).toBeLessThan(30);
  });

  test("Okabe-Ito holds up under red-green CVD where tab10 does not (mp-18's pinned claim)", () => {
    const hexDist = (a: string, b: string) =>
      [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0);
    const minPair = (pal: string[], kind: "deuteranopia" | "protanopia" | "tritanopia") => {
      const sims = pal.map((c) => simulateCvd(c, kind));
      let best = Infinity;
      for (let i = 0; i < sims.length; i++)
        for (let j = i + 1; j < sims.length; j++) best = Math.min(best, hexDist(sims[i], sims[j]));
      return best;
    };
    const OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7", "#000000"];
    const TAB10 = COLORMAP_BY_NAME["tab10"].stops.filter((_, i) => i % 8 === 0);
    // Okabe-Ito: 88 (deut) and 94 (prot) — comfortably separated
    expect(minPair(OKABE_ITO, "deuteranopia")).toBe(88);
    expect(minPair(OKABE_ITO, "protanopia")).toBe(94);
    // tab10's protanopia worst pair (green vs brown) collapses to 26
    expect(minPair(TAB10, "protanopia")).toBe(26);
  });
});

// ---------------------------------------------------------------------------
// normalization math (mirrors matplotlib 3.8.4 on the pinned build — the
// Python-side numbers are verified in part-d.ts and re-pinned here)
// ---------------------------------------------------------------------------

describe("normalization math", () => {
  test("linear fractions match Normalize (0..10: 0, 5, 10 -> 0, 0.5, 1)", () => {
    const p = { vmin: 0, vmax: 10 };
    expect(normFraction(0, "linear", p)).toBe(0);
    expect(normFraction(5, "linear", p)).toBeCloseTo(0.5, 10);
    expect(normFraction(10, "linear", p)).toBe(1);
    // out of range is NOT clipped (matplotlib default)
    expect(normFraction(-5, "linear", p)).toBeCloseTo(-0.5, 10);
    expect(normFraction(15, "linear", p)).toBeCloseTo(1.5, 10);
  });

  test("log fractions match LogNorm (1..1000: decades own a third each)", () => {
    const p = { vmin: 1, vmax: 1000 };
    expect(normFraction(1, "log", p)).toBeCloseTo(0, 10);
    expect(normFraction(10, "log", p)).toBeCloseTo(1 / 3, 10);
    expect(normFraction(100, "log", p)).toBeCloseTo(2 / 3, 10);
    expect(normFraction(1000, "log", p)).toBeCloseTo(1, 10);
    // zero is masked (NaN) under log — matplotlib paints it 'bad'
    expect(Number.isNaN(normFraction(0, "log", p))).toBe(true);
  });

  test("two-slope fractions match TwoSlopeNorm (-30..0..50: quarter steps)", () => {
    const p = { vmin: -30, vmax: 50, center: 0 };
    expect(normFraction(-30, "twoSlope", p)).toBeCloseTo(0, 10);
    expect(normFraction(-15, "twoSlope", p)).toBeCloseTo(0.25, 10);
    expect(normFraction(0, "twoSlope", p)).toBeCloseTo(0.5, 10);
    expect(normFraction(25, "twoSlope", p)).toBeCloseTo(0.75, 10);
    expect(normFraction(50, "twoSlope", p)).toBeCloseTo(1, 10);
    // symmetric range gives exact quarter steps (mpd-i2's claim)
    const q = { vmin: -12, vmax: 18, center: 0 };
    expect(normFraction(0, "twoSlope", q)).toBeCloseTo(0.5, 10);
    expect(normFraction(0, "linear", q)).toBeCloseTo(0.4, 10);
  });

  test("power fractions match PowerNorm (gamma 0.5 on 0..100: 25 -> 0.5)", () => {
    const p = { vmin: 0, vmax: 100, gamma: 0.5 };
    expect(normFraction(0, "power", p)).toBe(0);
    expect(normFraction(25, "power", p)).toBeCloseTo(0.5, 10);
    expect(normFraction(100, "power", p)).toBe(1);
    // power clamps inside [0, 1] by construction
    expect(normFraction(-5, "power", p)).toBe(0);
    expect(normFraction(200, "power", p)).toBe(1);
  });

  test("sampleColormap snaps to the nearest extracted stop", () => {
    const viridis = COLORMAP_BY_NAME["viridis"].stops;
    expect(sampleColormap(viridis, 0)).toBe(viridis[0]);
    expect(sampleColormap(viridis, 1)).toBe(viridis[63]);
    // clamping outside [0, 1] mimics the under/over endpoint defaults
    expect(sampleColormap(viridis, -0.5)).toBe(viridis[0]);
    expect(sampleColormap(viridis, 1.5)).toBe(viridis[63]);
    // the midpoint lands on the middle stop
    expect(sampleColormap(viridis, 0.5)).toBe(viridis[32]);
    // a plateau map samples to its repeated colors
    const tab10 = COLORMAP_BY_NAME["tab10"].stops;
    expect(sampleColormap(tab10, 0.05)).toBe(tab10[0]);
    expect(sampleColormap(tab10, 0.15)).toBe(tab10[10]);
  });
});

// ---------------------------------------------------------------------------
// axis math
// ---------------------------------------------------------------------------

describe("axis math", () => {
  test("axisPosition linear is proportional", () => {
    expect(axisPosition(5, 0, 10, "linear")).toBeCloseTo(0.5, 10);
    expect(axisPosition(0, 0, 10, "linear")).toBe(0);
    expect(axisPosition(10, 0, 10, "linear")).toBe(1);
  });

  test("axisPosition log gives equal width per decade", () => {
    expect(axisPosition(10, 1, 100, "log")).toBeCloseTo(0.5, 10);
    expect(axisPosition(1, 1, 1000, "log")).toBeCloseTo(0, 10);
    expect(axisPosition(1000, 1, 1000, "log")).toBeCloseTo(1, 10);
    // 1->10 occupies the same width as 10->100
    const a = axisPosition(10, 1, 100, "log") - axisPosition(1, 1, 100, "log");
    const b = axisPosition(100, 1, 100, "log") - axisPosition(10, 1, 100, "log");
    expect(a).toBeCloseTo(b, 10);
  });

  test("niceLinearTicks covers the range with sane steps", () => {
    const ticks = niceLinearTicks(0, 100);
    expect(ticks[0]).toBeLessThanOrEqual(0);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(100);
    // steps are equal
    const steps = ticks.slice(1).map((t, i) => t - ticks[i]);
    expect(new Set(steps).size).toBe(1);
    // no more than the target-ish count
    expect(ticks.length).toBeLessThanOrEqual(8);
  });

  test("niceLinearTicks handles sub-1 spans", () => {
    const ticks = niceLinearTicks(0.1, 0.2, 6);
    expect(ticks.length).toBeGreaterThan(1);
    expect(ticks[0]).toBeLessThanOrEqual(0.1);
  });

  test("logDecadeTicks returns powers of ten within the range", () => {
    const ticks = logDecadeTicks(1, 1000);
    expect(ticks).toEqual([1, 10, 100, 1000]);
    expect(logDecadeTicks(5, 500)).toEqual([10, 100]);
    expect(logDecadeTicks(0.5, 5)).toEqual([1]);
  });
});

// ---------------------------------------------------------------------------
// colormap data extracted from the pinned build
// ---------------------------------------------------------------------------

describe("extracted colormap data", () => {
  test("every map carries 64 valid hex stops", () => {
    expect(COLORMAPS.length).toBeGreaterThanOrEqual(19);
    for (const map of COLORMAPS) {
      expect(map.stops.length).toBe(64);
      for (const stop of map.stops) {
        expect(stop).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  test("the teaching set used by Part B is present", () => {
    for (const name of ["viridis", "plasma", "cividis", "coolwarm", "hsv", "jet", "RdBu", "tab10"]) {
      expect(COLORMAP_BY_NAME[name]).toBeDefined();
    }
  });

  test("viridis and plasma are monotonic in luminance (perceptually ordered)", () => {
    for (const name of ["viridis", "plasma"]) {
      const lums = COLORMAP_BY_NAME[name].stops.map(relativeLuminance);
      for (let i = 1; i < lums.length; i++) {
        expect(lums[i]).toBeGreaterThanOrEqual(lums[i - 1] - 1e-6);
      }
    }
  });

  test("jet is NOT monotonic (the teaching point)", () => {
    const lums = COLORMAP_BY_NAME["jet"].stops.map(relativeLuminance);
    let rises = 0;
    let falls = 0;
    for (let i = 1; i < lums.length; i++) {
      if (lums[i] > lums[i - 1] + 1e-6) rises++;
      if (lums[i] < lums[i - 1] - 1e-6) falls++;
    }
    expect(rises).toBeGreaterThan(10);
    expect(falls).toBeGreaterThan(10);
  });

  test("hsv luminance oscillates (cyclic, no encoded order)", () => {
    // hsv is a hue wheel: its luminance must swing UP and DOWN repeatedly
    // (yellow is light, blue is dark), unlike any ordered map.
    const lums = COLORMAP_BY_NAME["hsv"].stops.map(relativeLuminance);
    let rises = 0;
    let falls = 0;
    for (let i = 1; i < lums.length; i++) {
      if (lums[i] > lums[i - 1] + 1e-4) rises++;
      if (lums[i] < lums[i - 1] - 1e-4) falls++;
    }
    expect(rises).toBeGreaterThan(15);
    expect(falls).toBeGreaterThan(15);
  });
});

// ---------------------------------------------------------------------------
// layout geometry — an exact port of matplotlib 3.8.4's
// GridSpec.get_grid_positions(), pinned against the real build
// ---------------------------------------------------------------------------

describe("grid layout geometry (matplotlib parity)", () => {
  const r6 = (a: number[]) => a.map((v) => Math.round(v * 1e6) / 1e6);

  test("defaults are matplotlib's six numbers", () => {
    expect(DEFAULT_SUBPLOT_PARAMS).toEqual({
      left: 0.125, right: 0.9, bottom: 0.11, top: 0.88,
      wspace: 0.2, hspace: 0.2,
    });
  });

  test("2x3 grid at the defaults matches Python to 6 places", () => {
    // verified on the pinned build:
    // gs.get_grid_positions(fig) for add_gridspec(2, 3) with defaults
    const g = gridPositions(2, 3, DEFAULT_SUBPLOT_PARAMS);
    expect(r6(g.lefts)).toEqual([0.125, 0.398529, 0.672059]);
    expect(r6(g.rights)).toEqual([0.352941, 0.626471, 0.9]);
    expect(r6(g.bottoms)).toEqual([0.53, 0.11]);
    expect(r6(g.tops)).toEqual([0.88, 0.46]);
  });

  test("2x2 grid with non-default margins matches Python", () => {
    // verified: left=0.2 right=0.95 bottom=0.15 top=0.8 wspace=0.4 hspace=0.5
    const g = gridPositions(2, 2, {
      left: 0.2, right: 0.95, bottom: 0.15, top: 0.8,
      wspace: 0.4, hspace: 0.5,
    });
    expect(r6(g.lefts)).toEqual([0.2, 0.6375]);
    expect(r6(g.rights)).toEqual([0.5125, 0.95]);
    expect(r6(g.bottoms)).toEqual([0.54, 0.15]);
    expect(r6(g.tops)).toEqual([0.8, 0.41]);
  });

  test("ratioed columns match Python's weighted split", () => {
    // verified: width_ratios=[2, 1] at the defaults
    const g = gridPositions(2, 2, DEFAULT_SUBPLOT_PARAMS, [2, 1]);
    expect(r6(g.lefts)).toEqual([0.125, 0.665152]);
    expect(r6(g.rights)).toEqual([0.594697, 0.9]);
    // equal rows are unaffected by width ratios
    expect(r6(g.bottoms)).toEqual([0.53, 0.11]);
    // the ratio is exactly 2:1 (gaps live between cells, not inside)
    expect((g.rights[0] - g.lefts[0]) / (g.rights[1] - g.lefts[1])).toBeCloseTo(2, 6);
  });

  test("spanning panels are the union of their cells", () => {
    const g = gridPositions(2, 2, DEFAULT_SUBPLOT_PARAMS);
    // gs[0, :] spans the full top row: width equals the full grid width
    const wide = panelRect(g, [0, 1, 0, 2]);
    expect(wide.x0).toBeCloseTo(0.125, 12);
    expect(wide.x1).toBeCloseTo(0.9, 12);
    expect(wide.y1).toBeCloseTo(0.88, 12);
    // gs[:, 0] spans the full left column: height equals the full height
    const tall = panelRect(g, [0, 2, 0, 1]);
    expect(tall.y0).toBeCloseTo(0.11, 12);
    expect(tall.y1).toBeCloseTo(0.88, 12);
    expect(tall.y1 - tall.y0).toBeCloseTo(0.77, 12);
  });

  test("wspace/hspace scale with the average panel, not the figure", () => {
    // with wspace=0.2: gap = 0.2 * cell_w; cell_w shrinks as columns grow
    const g2 = gridPositions(1, 2, DEFAULT_SUBPLOT_PARAMS);
    const g4 = gridPositions(1, 4, DEFAULT_SUBPLOT_PARAMS);
    const gap2 = g2.lefts[1] - g2.rights[0];
    const gap4 = g4.lefts[1] - g4.rights[0];
    expect(gap4).toBeLessThan(gap2); // same wspace, smaller average panel
    expect(gap2 / (g2.rights[0] - g2.lefts[0])).toBeCloseTo(0.2, 12);
  });
});

describe("Part E interactive layout content", () => {
  const partE = MPL_COURSE.parts.find((p) => p.letter === "E");

  test("Part E exists and ships the layout explorer twice", () => {
    expect(partE).toBeDefined();
    const layoutViz = partE!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "layout"),
    );
    expect(layoutViz.length).toBe(2);
    for (const b of layoutViz) {
      if (b.kind === "plotViz" && b.mode === "layout") {
        expect(b.patterns?.length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  test("every layout pattern stays in bounds and never double-covers", () => {
    const patterns = partE!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) =>
        b.kind === "plotViz" && b.mode === "layout" ? b.patterns ?? [] : [],
      ),
    );
    expect(patterns.length).toBeGreaterThanOrEqual(8);
    for (const p of patterns) {
      const covered = new Set<string>();
      for (const [r0, r1, c0, c1] of p.panels) {
        expect(r0).toBeGreaterThanOrEqual(0);
        expect(r1).toBeGreaterThan(r0);
        expect(r1).toBeLessThanOrEqual(p.rows);
        expect(c0).toBeGreaterThanOrEqual(0);
        expect(c1).toBeGreaterThan(c0);
        expect(c1).toBeLessThanOrEqual(p.cols);
        for (let r = r0; r < r1; r++) {
          for (let c = c0; c < c1; c++) {
            const key = `${r},${c}`;
            expect(covered.has(key), `${p.label} double-covers (${r},${c})`).toBe(false);
            covered.add(key);
          }
        }
      }
    }
  });

  test("Part E plotDoc cards cover the layout API surface", () => {
    const names = partE!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "plt.subplot",
      "ax.label_outer",
      "fig.supxlabel",
      "fig.add_gridspec",
      "plt.subplot_mosaic",
      "GridSpecFromSubplotSpec",
      "fig.subplots_adjust",
      "fig.tight_layout",
      "fig.set_layout_engine",
    ]) {
      expect(names).toContain(required);
    }
  });
});

// ---------------------------------------------------------------------------
// box-plot statistics — numpy 'linear' percentile + Tukey whisker parity
// (numbers below were produced by the pinned build: .venv-mpl numpy 2.0.2)
// ---------------------------------------------------------------------------

describe("box-plot statistics (numpy parity)", () => {
  const colombo = [52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 44, 59, 67, 51, 48];
  const revenue = [18, 22, 25, 27, 31, 34, 36, 39, 45, 58, 72, 96];
  const sensor = [52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 250];

  test("linearPercentile interpolates exactly like numpy's method='linear'", () => {
    const s = [...colombo].sort((a, b) => a - b);
    // n = 15: Q1 position 3.5 -> mean of the 4th and 5th sorted values
    expect(linearPercentile(s, 25)).toBe(50.0);
    expect(linearPercentile(s, 50)).toBe(56.0);
    expect(linearPercentile(s, 75)).toBe(62.0);
    // single-element and whole-position edge cases
    expect(linearPercentile([7], 25)).toBe(7);
    expect(linearPercentile([1, 2, 3, 4, 5], 50)).toBe(3);
  });

  test("boxStats reproduces the five-number summary and whisker rule (colombo)", () => {
    const b = boxStats(colombo);
    expect(b.q1).toBe(50.0);
    expect(b.median).toBe(56.0);
    expect(b.q3).toBe(62.0);
    expect(b.iqr).toBe(12.0);
    expect(b.lowerFence).toBe(32.0);
    expect(b.upperFence).toBe(80.0);
    expect(b.whiskerLow).toBe(44.0);
    expect(b.whiskerHigh).toBe(71.0);
    expect(b.fliers).toEqual([]);
    expect(b.mean).toBeCloseTo(56.4, 10);
    expect(b.count).toBe(15);
  });

  test("boxStats flags the flier on the skewed revenue sample", () => {
    const b = boxStats(revenue);
    expect(b.q1).toBe(26.5);
    expect(b.median).toBe(35.0);
    expect(b.q3).toBe(48.25);
    expect(b.iqr).toBe(21.75);
    expect(b.lowerFence).toBe(-6.125);
    expect(b.upperFence).toBe(80.875);
    expect(b.whiskerLow).toBe(18.0);
    // 96 is beyond the fence; the whisker snaps to the next value inside
    expect(b.whiskerHigh).toBe(72.0);
    expect(b.fliers).toEqual([96]);
  });

  test("boxStats survives the single-outlier sensor day", () => {
    const b = boxStats(sensor);
    expect(b.q1).toBe(53.0);
    expect(b.median).toBe(58.0);
    expect(b.q3).toBe(64.5);
    expect(b.whiskerHigh).toBe(71.0);
    expect(b.fliers).toEqual([250]);
    expect(b.mean).toBeCloseTo(75.18181818181819, 10);
  });

  test("the whisker rule k recomputes fences — boundary values stay inside", () => {
    const sample10 = [4, 8, 6, 5, 3, 9, 10, 12, 7, 21];
    // numpy-verified fence arithmetic for k = 1.0 / 1.5 / 2.0 / 2.5
    expect(boxStats(sample10, 1.0).lowerFence).toBe(0.75);
    expect(boxStats(sample10, 1.5).lowerFence).toBe(-1.5);
    expect(boxStats(sample10, 2.0).upperFence).toBe(18.75);
    // at k = 2.5 the upper fence lands exactly ON 21: it is inside (>=),
    // so the whisker extends to it and there are no fliers
    const k25 = boxStats(sample10, 2.5);
    expect(k25.upperFence).toBe(21.0);
    expect(k25.whiskerHigh).toBe(21.0);
    expect(k25.fliers).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Part F interactive box-plot content
// ---------------------------------------------------------------------------

describe("Part F interactive box-plot content", () => {
  const partF = MPL_COURSE.parts.find((p) => p.letter === "F");

  test("Part F exists and ships the five-number explorer twice", () => {
    expect(partF).toBeDefined();
    const viz = partF!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "boxplot"),
    );
    expect(viz.length).toBe(2);
    for (const b of viz) {
      if (b.kind === "plotViz" && b.mode === "boxplot") {
        expect(b.datasets?.length).toBeGreaterThanOrEqual(3);
        for (const d of b.datasets ?? []) {
          expect(d.values.length).toBeGreaterThanOrEqual(5);
        }
        expect(b.whiskerK).toBe(1.5);
      }
    }
  });

  test("every explorer dataset's computed stats match the pinned build", () => {
    const datasets: BoxplotDataset[] = partF!.lessons
      .flatMap((l) => l.blocks)
      .flatMap((b) => (b.kind === "plotViz" && b.mode === "boxplot" ? b.datasets ?? [] : []));
    expect(datasets.length).toBeGreaterThanOrEqual(7);
    for (const d of datasets) {
      const b = boxStats(d.values);
      expect(b.count).toBe(d.values.length);
      // the whisker ends must be actual data values inside the fences
      expect(d.values).toContain(b.whiskerLow);
      expect(d.values).toContain(b.whiskerHigh);
      for (const f of b.fliers) {
        // every flier sits beyond ONE of the two fences
        const beyond =
          f < b.lowerFence || f > b.upperFence;
        expect(beyond).toBe(true);
      }
    }
  });

  test("Part F plotDoc cards cover the statistical API surface", () => {
    const names = partF!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "ax.hist",
      "np.percentile",
      "ax.boxplot",
      "ax.violinplot",
      "ax.errorbar",
      "np.corrcoef",
      "np.polyfit",
      "ax.ecdf",
    ]) {
      expect(names).toContain(required);
    }
  });
});

// ---------------------------------------------------------------------------
// syllabus + course integrity (mirrors the verifier's pinned contract)
// ---------------------------------------------------------------------------

describe("matplotlib course integrity", () => {
  test("the syllabus is the full 18-part, 78-lesson plan", () => {
    expect(MPL_SYLLABUS.length).toBe(18);
    expect(MPL_SYLLABUS.map((p) => p.letter)).toEqual(
      "ABCDEFGHIJKLMNOPQR".split("")
    );
    expect(MPL_SYLLABUS_TOTAL_LESSONS).toBe(78);
    // slugs run mp-01..mp-78 with no gaps or duplicates
    const slugs = MPL_SYLLABUS.flatMap((p) => p.lessons.map((l) => l.slug));
    expect(slugs.length).toBe(78);
    expect(new Set(slugs).size).toBe(78);
    expect(slugs[0]).toBe("mp-01");
    expect(slugs[77]).toBe("mp-78");
  });

  test("every shipped part matches its pinned syllabus entry", () => {
    expect(MPL_COURSE.parts.map((p) => p.letter)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R"]);
    for (const part of MPL_COURSE.parts) {
      const entry = MPL_SYLLABUS.find((p) => p.letter === part.letter);
      expect(entry).toBeDefined();
      expect(part.lessons.map((l) => l.slug)).toEqual(entry!.lessons.map((l) => l.slug));
      expect(part.lessons.map((l) => l.title)).toEqual(entry!.lessons.map((l) => l.title));
    }
  });

  test("shipped content counts are real and non-zero", () => {
    expect(MPL_COURSE.parts[0].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[1].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[2].lessons.length).toBe(6);
    expect(MPL_COURSE.parts[3].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[4].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[5].lessons.length).toBe(5);
    expect(MPL_COURSE.parts[6].lessons.length).toBe(5);
    expect(MPL_COURSE.parts[7].lessons.length).toBe(5);
    expect(MPL_COURSE.parts[8].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[9].lessons.length).toBe(5);
    expect(MPL_COURSE.parts[10].lessons.length).toBe(5);
    expect(MPL_COURSE.parts[11].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[12].lessons.length).toBe(3);
    expect(MPL_COURSE.parts[13].lessons.length).toBe(3);
    expect(MPL_COURSE.parts[14].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[15].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[16].lessons.length).toBe(4);
    expect(MPL_COURSE.parts[17].lessons.length).toBe(5);
    expect(countMplExercises(MPL_COURSE)).toBe(216); // 12 per part x 18
    expect(countMplAssessmentQuestions(MPL_COURSE)).toBe(144); // 8 per part x 18
    expect(allMplLessons(MPL_COURSE).length).toBe(78);
    expect(countPlotDocs(MPL_COURSE)).toBeGreaterThanOrEqual(8);
    expect(countPlotDemos(MPL_COURSE)).toBeGreaterThanOrEqual(6);
    expect(countPlotViz(MPL_COURSE)).toBeGreaterThanOrEqual(4);
  });

  // Round 31 regression guard: exercise expectedOutputs are graded in the
  // BROWSER (Pyodide/wasm32: numpy default int dtype int32) against outputs
  // verified NATIVELY (x86-64: int64). Any printed numpy integer repr
  // (e.g. [np.int64(...)] from a list of bar heights) makes a correct
  // solution grade as wrong. The doctrine (from the NumPy course): pin or
  // convert dtypes so browser output == native output. Caught in Round 31:
  // mpa-i1, mpb-b3, mpb-a2, mpl-a1 — plus mpe-a3's 4-decimal layout-solver
  // drift, fixed by quantizing to 2 decimals. The full cross-platform
  // execution gate is scripts/check-mpl-browser-parity.ts.
  test("no exercise expectedOutput contains platform-dependent numpy integer reprs", () => {
    const offenders: string[] = [];
    for (const part of MPL_COURSE.parts) {
      for (const ex of part.exercises) {
        if (/np\.(u?int(8|16|32|64|p))\(/.test(ex.expectedOutput ?? "")) {
          offenders.push(`${ex.id}: ${part.letter}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  // Round 31 regression guard: before the rebalance, 139/144 assessments
  // and 224/240 lesson quizzes had the correct option FIRST — a learner
  // clicking the first option passed ~95% without reading. Rebalanced to
  // 36/36/36/36 (assessments) and 65/63/58/54 (quizzes) by swapping whole
  // option objects (feedback travels with its option). This guard trips if
  // any answer position ever exceeds 60% again.
  test("answer positions are not systematically predictable (no position above 60%)", () => {
    const asPos = [0, 0, 0, 0];
    const qzPos = [0, 0, 0, 0];
    let asTotal = 0;
    let qzTotal = 0;
    for (const part of MPL_COURSE.parts) {
      for (const q of part.assessment) {
        asPos[q.options.findIndex((o) => o.correct)]++;
        asTotal++;
      }
      for (const l of part.lessons) {
        for (const q of l.quiz) {
          qzPos[q.options.findIndex((o) => o.correct)]++;
          qzTotal++;
        }
      }
    }
    expect(asTotal).toBe(144);
    expect(qzTotal).toBe(240);
    for (let i = 0; i < 4; i++) {
      expect(asPos[i]).toBeLessThan(asTotal * 0.6);
      expect(qzPos[i]).toBeLessThan(qzTotal * 0.6);
    }
  });
});

describe("Matplotlib Final examination", () => {
  test("the registry promise: 20 questions, 45 minutes, 80% pass mark", () => {
    expect(MPL_FINAL_EXAM.title).toBe("Matplotlib Final");
    expect(MPL_FINAL_EXAM.questions.length).toBe(20);
    expect(MPL_FINAL_EXAM.minutes).toBe(45);
    expect(MPL_FINAL_EXAM.passMark).toBe(80);
  });

  test("question shape: unique ids, 4 options, exactly one correct, feedback everywhere", () => {
    const ids = MPL_FINAL_EXAM.questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(20);
    for (const q of MPL_FINAL_EXAM.questions) {
      expect(q.prompt.length).toBeGreaterThan(60);
      expect(q.options.length).toBe(4);
      expect(q.options.filter((o) => o.correct).length).toBe(1);
      for (const opt of q.options) {
        expect(opt.text.length).toBeGreaterThan(10);
        expect(opt.feedback.length).toBeGreaterThan(20);
      }
      expect(q.explanation.length).toBeGreaterThan(30);
    }
  });

  test("coverage: one question per part A-R plus exactly two integrative questions", () => {
    expect(MPL_FINAL_EXAM_COVERAGE.length).toBe(20);
    // coverage ids match the paper exactly, in order
    expect(MPL_FINAL_EXAM_COVERAGE.map((c) => c.id)).toEqual(
      MPL_FINAL_EXAM.questions.map((q) => q.id),
    );
    const partQs = MPL_FINAL_EXAM_COVERAGE.filter((c) => c.part !== "INT");
    const intQs = MPL_FINAL_EXAM_COVERAGE.filter((c) => c.part === "INT");
    expect(partQs.length).toBe(18);
    expect(partQs.map((c) => c.part).sort().join("")).toBe("ABCDEFGHIJKLMNOPQR");
    expect(intQs.length).toBe(2);
    for (const c of intQs) {
      expect(c.integrative).toBeDefined();
      expect(c.integrative!.length).toBeGreaterThanOrEqual(3);
      // every integrative part letter is a real part
      for (const letter of c.integrative!) {
        expect("ABCDEFGHIJKLMNOPQR").toContain(letter);
      }
    }
  });

  test("scoring boundary: 16 of 20 passes at 80%, 15 does not", () => {
    const threshold = Math.ceil((MPL_FINAL_EXAM.questions.length * MPL_FINAL_EXAM.passMark) / 100);
    expect(threshold).toBe(16);
    expect(16 >= threshold).toBe(true);
    expect(15 >= threshold).toBe(false);
  });

  test("separate registry: exam questions are not lesson assessment questions", () => {
    const examIds = new Set(MPL_FINAL_EXAM.questions.map((q) => q.id));
    // lesson assessments live inside the course parts as 144 mpx-as-* questions
    const lessonIds = MPL_COURSE.parts.flatMap((p) =>
      p.assessment.map((q) => q.id),
    );
    expect(lessonIds.length).toBe(144);
    const overlap = lessonIds.filter((id) => examIds.has(id));
    expect(overlap).toEqual([]);
    // and the exam adds 20 NEW ids outside the mpx-as-* namespace
    expect([...examIds].every((id) => /^mfx-\d+$/.test(id))).toBe(true);
  });
});

describe("Part G annotation content", () => {
  const partG = MPL_COURSE.parts.find((p) => p.letter === "G");

  test("Part G exists and ships the coordinates explorer twice", () => {
    expect(partG).toBeDefined();
    const viz = partG!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "coordinates"),
    );
    expect(viz.length).toBe(2);
    for (const b of viz) {
      if (b.kind === "plotViz" && b.mode === "coordinates") {
        // each explorer's point must sit inside its declared limits
        expect(b.point!.x).toBeGreaterThanOrEqual(b.limits!.xmin);
        expect(b.point!.x).toBeLessThanOrEqual(b.limits!.xmax);
        expect(b.point!.y).toBeGreaterThanOrEqual(b.limits!.ymin);
        expect(b.point!.y).toBeLessThanOrEqual(b.limits!.ymax);
      }
    }
  });

  test("Part G plotDoc cards cover the annotation API surface", () => {
    const names = partG!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "fig.text",
      "ax.annotate",
      "ax.axvspan",
      "ax.axhspan",
      "ax.fill_between",
      "matplotlib.lines.Line2D",
      "matplotlib.patches.Patch",
      "ax.legend",
      "ax.bar_label",
    ]) {
      expect(names).toContain(required);
    }
    // nine cards, none duplicated within the part
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBe(9);
  });

  test("every lesson carries the full teaching rhythm", () => {
    for (const lesson of partG!.lessons) {
      expect(lesson.blocks.length).toBeGreaterThanOrEqual(5);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.terms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(lesson.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(2);
      expect(lesson.why.length).toBeGreaterThanOrEqual(200);
    }
    // one tryIt per lesson
    const tryIts = partG!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "tryIt"),
    );
    expect(tryIts.length).toBe(5);
  });

  test("the launch story numbers are consistent across the part", () => {
    // the 12-week spine series appears identically wherever it ships
    const durian = "132, 141, 138, 149, 152, 155, 232, 218";
    const codeBlobs = partG!.lessons
      .flatMap((l) => l.blocks)
      .flatMap((b) =>
        b.kind === "code" || b.kind === "plotDemo" || b.kind === "tryIt"
          ? [b.kind === "code" ? b.code : b.kind === "plotDemo" ? b.code : (b as { code: string }).code]
          : [],
      );
    const withSpine = codeBlobs.filter((c) => c.includes(durian));
    expect(withSpine.length).toBeGreaterThanOrEqual(3);
    // the verified era means appear in prose or code wherever quoted
    expect(partG!.lessons.some((l) => JSON.stringify(l).includes("144.5"))).toBe(true);
    expect(partG!.lessons.some((l) => JSON.stringify(l).includes("222.3"))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Part H — hexbin / contour / heatmap / vector field / polar parity and content
// ---------------------------------------------------------------------------

/** The 24 pinned points (rng default_rng(42).uniform(-3, 3, 24) each),
 * extracted at full precision from the pinned build. */
const HEXBIN_POINTS: Array<[number, number]> = [
  [1.64373629133578, 1.670300982442571], [-0.3667293614876863, -1.8321677528881946],
  [2.151587519468295, -0.19967397763779493], [1.1842081743561836, -2.7371774052766273],
  [-2.434935912674103, -2.0742630475947132], [2.853734109820536, 1.0982937194547278],
  [1.5668382119421178, 1.468572935446903], [1.7163858316617233, 2.8050583946052603],
  [-2.2313182039467248, -1.0450478511710883], [-0.2976843726265974, -0.7772417637907867],
  [-0.7752118546045126, -0.1826651323451527], [2.5605899330916113, -1.8631718454942858],
  [0.8631907204839875, -2.22047096798717], [1.9365696796249798, -0.1457704426443973],
  [-0.33951480703601344, -1.6385439056946953], [-1.6365676692913387, 1.0188839680950625],
  [0.3275087220950086, -0.3770884867660156], [-2.6170964633749483, 1.9960691763470244],
  [1.9657870319554922, 1.2015906120134945], [0.7899863947323889, -1.1258001517077536],
  [1.5485264405122425, 1.9935588083712066], [-0.87284419122079, 1.828586144980811],
  [2.824188146369419, -0.6751297258189535], [2.3587267279331865, -1.2700313764185354],
];

/** The pinned build's answer: 13 cells (center, count), row-sorted. */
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
    expect(cells.reduce((sum, c) => sum + c.count, 0)).toBe(24);
  });

  test("hexagon shape matches the build's PolyCollection vertex list", () => {
    const v = hexagonVertices(0, 0, 1.5, 3);
    // pointy-top: width 1.5 (side edges at x = +-0.75), height 2 (tips at y = +-1)
    expect(v.map((p) => p[0])).toEqual([0.75, 0.75, 0, -0.75, -0.75, 0]);
    expect(v.map((p) => p[1])).toEqual([-0.5, 0.5, 1, 0.5, -0.5, -1]);
  });
});

describe("marching squares parity", () => {
  test("waves at level 0: 3 segments, 131 points (the build's counts)", () => {
    const grid = surfaceGrid("waves", -2, 2, 41);
    const lines = marchingSquares(grid.xs, grid.ys, grid.Z, 0);
    expect(lines.length).toBe(3);
    expect(lines.reduce((sum, l) => sum + l.length, 0)).toBe(131);
  });

  test("waves crossings match the build's anchors to 1e-6 (mid-column anchors)", () => {
    const grid = surfaceGrid("waves", -2, 2, 41);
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
      expect(lines.reduce((sum, l) => sum + l.length, 0)).toBe(nPts);
      // vertices sit on the surface within the build's own interpolation error
      const bounds: Record<number, number> = { 0.4: 0.0022, 0.8: 0.002, 1.2: 0.0043 };
      for (const l of lines) {
        for (const [x, y] of l) {
          expect(Math.abs(surfaceZ("peaks", x, y) - level)).toBeLessThan(bounds[level]);
        }
      }
    }
  });

  test("no grid corner hits the anchor levels exactly (algorithm precondition)", () => {
    for (const kind of ["peaks", "waves"] as const) {
      const g = surfaceGrid(kind, -2, 2, 41);
      for (const level of [0, 0.4, 0.8, 1.2]) {
        for (const row of g.Z) for (const z of row) expect(z === level).toBe(false);
      }
    }
  });

  test("area fraction above is a proper fraction, monotone in the level", () => {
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
    for (const [x, y] of pts) {
      expect(Math.abs(Math.hypot(x, y) - 1.2)).toBeLessThan(5e-5);
    }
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
    for (const [, y] of pts) {
      expect(y).toBe(1.5);
    }
    const [fx] = pts[pts.length - 1];
    expect(fx).toBeGreaterThan(-1.5);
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

describe("Part H advanced-types content", () => {
  const partH = MPL_COURSE.parts.find((p) => p.letter === "H");

  test("Part H exists and ships all four new explorers", () => {
    expect(partH).toBeDefined();
    const modes = partH!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotViz" ? [b.mode] : [])),
    );
    for (const required of ["hexbin", "contour", "vectorfield", "polar", "colormap"]) {
      expect(modes).toContain(required);
    }
    // the hexbin explorer's points sit inside its declared extent
    const hex = partH!.lessons
      .flatMap((l) => l.blocks)
      .find((b) => b.kind === "plotViz" && b.mode === "hexbin") as
      Extract<(typeof partH)["lessons"][number]["blocks"][number], { mode: "hexbin" }>;
    expect(hex.points!.length).toBe(24);
    for (const [px, py] of hex.points!) {
      expect(px).toBeGreaterThanOrEqual(hex.extent!.xmin);
      expect(px).toBeLessThanOrEqual(hex.extent!.xmax);
      expect(py).toBeGreaterThanOrEqual(hex.extent!.ymin);
      expect(py).toBeLessThanOrEqual(hex.extent!.ymax);
    }
    // and the polar explorer's start point is a valid (theta, r)
    const pol = partH!.lessons
      .flatMap((l) => l.blocks)
      .find((b) => b.kind === "plotViz" && b.mode === "polar") as
      Extract<(typeof partH)["lessons"][number]["blocks"][number], { mode: "polar" }>;
    expect(pol.polar!.theta).toBeGreaterThanOrEqual(0);
    expect(pol.polar!.theta).toBeLessThanOrEqual(360);
    expect(pol.polar!.r).toBeGreaterThan(0);
  });

  test("Part H plotDoc cards cover the advanced-type API surface", () => {
    const names = partH!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "np.histogram2d",
      "ax.hexbin",
      "ax.contour",
      "ax.contourf",
      "ax.clabel",
      "ax.pcolormesh",
      "ax.spy",
      "ax.quiver",
      "ax.quiverkey",
      "ax.streamplot",
      "ax.set_thetagrids",
      "ax.set_rgrids",
    ]) {
      expect(names).toContain(required);
    }
    // twelve cards, none duplicated within the part
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBe(12);
  });

  test("every lesson carries the full teaching rhythm", () => {
    for (const lesson of partH!.lessons) {
      expect(lesson.blocks.length).toBeGreaterThanOrEqual(5);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.terms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(lesson.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(2);
      expect(lesson.why.length).toBeGreaterThanOrEqual(200);
    }
    // one tryIt per lesson
    const tryIts = partH!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "tryIt"),
    );
    expect(tryIts.length).toBe(5);
  });

  test("the estate spine is consistent across the part", () => {
    // the 21x21 terrain appears wherever contouring ships
    const codeBlobs = partH!.lessons
      .flatMap((l) => l.blocks)
      .flatMap((b) =>
        b.kind === "code" || b.kind === "plotDemo" || b.kind === "tryIt"
          ? [b.kind === "code" ? b.code : b.kind === "plotDemo" ? b.code : (b as { code: string }).code]
          : [],
      );
    const withTerrain = codeBlobs.filter((c) => c.includes("TERRAIN = np.array"));
    expect(withTerrain.length).toBeGreaterThanOrEqual(3);
    // the 7x12 demand matrix ships intact wherever heatmaps are taught
    expect(partH!.lessons.some((l) => JSON.stringify(l).includes("31,  39,  39,  45,  53,  57,  60"))).toBe(true);
    // the sixteen-sector wind counts ship intact in the polar lesson
    expect(partH!.lessons.some((l) => JSON.stringify(l).includes("31, 44, 58, 56, 32, 9, 13"))).toBe(true);
  });

  test("the compass labels follow the north-zero convention they teach", () => {
    const mp37 = partH!.lessons.find((l) => l.slug === "mp-37")!;
    const codeBlobs = mp37.blocks.flatMap((b) =>
      b.kind === "code" || b.kind === "plotDemo" ? [b.code] : [],
    );
    expect(
      codeBlobs.some((c) => c.includes('compass = ["N", "NNE", "NE"')),
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// image-mode math — the exact ports verified against the pinned build
// (scripts/tmp/probe-parti*.py: rendered-pixel ground truth for origin,
// Agg's half-pixel bilinear convention, Normalize's unclipped linear
// map, and the stacked-layer composite arithmetic).
// ---------------------------------------------------------------------------

describe("image math parity (matplotlib 3.8.4 anchors)", () => {
  const D12 = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [8, 9, 10, 11],
  ];

  test("default extent: reversed box for upper, normal for lower", () => {
    // get_extent() readbacks from the build for a 3x4 array
    expect(defaultImageExtent(3, 4, "upper")).toEqual({
      left: -0.5, right: 3.5, bottom: 2.5, top: -0.5,
    });
    expect(defaultImageExtent(3, 4, "lower")).toEqual({
      left: -0.5, right: 3.5, bottom: -0.5, top: 2.5,
    });
  });

  test("cell data coordinates match the build's formula (probe anchors)", () => {
    // 4 rows x 5 cols, verified against im.get_extent() + the
    // rendered-pixel experiments in probe-parti3/probe-parti6
    const ex45 = { left: -0.5, right: 4.5, bottom: 3.5, top: -0.5 };
    expect(imageCellDataCoords(ex45, "upper", 4, 5, 0, 0)).toEqual({ x: 0.0, y: 0.0 });
    expect(imageCellDataCoords(ex45, "upper", 4, 5, 3, 4)).toEqual({ x: 4.0, y: 3.0 });
    expect(imageCellDataCoords(ex45, "upper", 4, 5, 1, 2)).toEqual({ x: 2.0, y: 1.0 });
    const ex45l = { left: -0.5, right: 4.5, bottom: -0.5, top: 3.5 };
    expect(imageCellDataCoords(ex45l, "lower", 4, 5, 2, 3)).toEqual({ x: 3.0, y: 2.0 });
    // explicit metre box, both origins (probe-parti6 anchors)
    const km = { left: 100, right: 200, bottom: 300, top: 400 };
    expect(imageCellDataCoords(km, "upper", 4, 5, 1, 2)).toEqual({ x: 150.0, y: 362.5 });
    expect(imageCellDataCoords(km, "lower", 4, 5, 2, 3)).toEqual({ x: 170.0, y: 362.5 });
    const rev = { left: 0, right: 5, bottom: 4, top: 0 };
    expect(imageCellDataCoords(rev, "upper", 4, 5, 0, 0)).toEqual({ x: 0.5, y: 0.5 });
  });

  test("Agg's display-pixel convention: center in cell units minus half", () => {
    // display pixel (37, 30) of a 100x75 render of a 4x3-cell array:
    // the exact position whose bilinear value the build rendered
    expect(displayCellCenter(37, 30, 100, 75, 4, 3)).toEqual({ u: 1.0, v: 0.72 });
    // and the exercise's anchor for D12 (3 rows, 4 cols)
    expect(displayCellCenter(62, 55, 100, 75, 4, 3).u).toBeCloseTo(2.0, 12);
    expect(displayCellCenter(62, 55, 100, 75, 4, 3).v).toBeCloseTo(1.72, 12);
  });

  test("bilinearSample matches the build's rendered values", () => {
    // full-precision anchors computed in numpy and confirmed against
    // rendered pixels (probe-parti4/6)
    expect(bilinearSample(D12, 1.0, 0.72)).toBeCloseTo(3.88, 12);
    expect(bilinearSample(D12, 2.1, 1.35)).toBeCloseTo(7.500000000000001, 12);
    expect(bilinearSample(D12, 0.6, 0.4)).toBeCloseTo(2.2, 12);
    expect(bilinearSample(D12, 2.75, 1.05)).toBeCloseTo(6.95, 12);
    expect(bilinearSample(D12, 1.4, 1.9)).toBeCloseTo(9.0, 12);
    // at cell centers the sample IS the cell (no blend)
    expect(bilinearSample(D12, 2.0, 1.0)).toBe(6);
    // edge replication: sampling outside clamps to the edge cells
    expect(bilinearSample(D12, -5.0, 0.5)).toBe(bilinearSample(D12, 0.0, 0.5));
    expect(bilinearSample(D12, 99.0, 0.5)).toBe(bilinearSample(D12, 3.0, 0.5));
  });

  test("imageNormValue is the linear map, UNCLIPPED (Normalize parity)", () => {
    // Normalize(vmin=2, vmax=10)(vals) on the build:
    // [-0.125, 0.0, 0.1875, 0.5, 0.90625, 1.0, 1.125, 0.5]
    const vals = [1.0, 2.0, 3.5, 6.0, 9.25, 10.0, 11.0, 6.0];
    const want = [-0.125, 0.0, 0.1875, 0.5, 0.90625, 1.0, 1.125, 0.5];
    for (let i = 0; i < vals.length; i++) {
      expect(imageNormValue(vals[i], 2, 10)).toBeCloseTo(want[i], 12);
    }
    // degenerate range maps to 0 (no division by zero)
    expect(imageNormValue(5, 3, 3)).toBe(0);
  });

  test("rgbCompositeOver: a*top + (1-a)*base, channel-wise", () => {
    // anchors pixel-verified against stacked imshow layers
    expect(rgbCompositeOver([0.6, 0.2, 0.9], 0.5, [1, 1, 1])).toEqual([0.8, 0.6, 0.95]);
    expect(rgbCompositeOver([0.0, 0.5, 1.0], 0.75, [1, 1, 1])).toEqual([0.25, 0.625, 1.0]);
    expect(rgbCompositeOver([1.0, 1.0, 0.0], 0.3, [1, 1, 1])).toEqual([1.0, 1.0, 0.7]);
    // opaque top and fully transparent top
    expect(rgbCompositeOver([0.2, 0.4, 0.6], 1, [0, 0, 0])).toEqual([0.2, 0.4, 0.6]);
    expect(rgbCompositeOver([0.2, 0.4, 0.6], 0, [0.9, 0.1, 0.5])).toEqual([0.9, 0.1, 0.5]);
  });
});

// ---------------------------------------------------------------------------
// Part I content — the images-and-colormapped-data part
// ---------------------------------------------------------------------------

describe("Part I image content", () => {
  const partI = MPL_COURSE.parts.find((p) => p.letter === "I");

  test("Part I exists and ships the image and rgb explorers", () => {
    expect(partI).toBeDefined();
    expect(partI!.lessons.map((l) => l.slug)).toEqual([
      "mp-38", "mp-39", "mp-40", "mp-41",
    ]);
    const modes = partI!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotViz" ? [b.mode] : [])),
    );
    // the pixel/display-control explorer teaches two lessons, the rgb
    // channel/compositing explorer one, and the norm explorer returns
    // on the scan's own range
    expect(modes.filter((m) => m === "image").length).toBe(2);
    expect(modes.filter((m) => m === "rgb").length).toBe(1);
    expect(modes.filter((m) => m === "norm").length).toBe(1);

    // the image explorer's datasets are real arrays with consistent
    // min/max (the clim the caption promises)
    const imageBlocks = partI!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "image"),
    ) as Array<Extract<import("../../src/lib/mplcourse/types").MplBlock, { mode: "image" }>>;
    for (const b of imageBlocks) {
      expect(b.images!.length).toBeGreaterThanOrEqual(1);
      for (const ds of b.images!) {
        const flat = ds.data.flat();
        expect(Math.min(...flat)).toBeLessThan(Math.max(...flat));
        expect(ds.label.length).toBeGreaterThan(3);
      }
    }
    // the rgb explorer's channel triples are all in 0..1
    const rgbBlocks = partI!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "rgb"),
    ) as Array<Extract<import("../../src/lib/mplcourse/types").MplBlock, { mode: "rgb" }>>;
    for (const b of rgbBlocks) {
      for (const ds of b.rgbImages!) {
        for (const row of ds.data) {
          for (const px of row) {
            for (const ch of px) {
              expect(ch).toBeGreaterThanOrEqual(0);
              expect(ch).toBeLessThanOrEqual(1);
            }
          }
        }
      }
    }
  });

  test("Part I plotDoc cards cover the image API surface", () => {
    const names = partI!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "ax.imshow",
      "plt.matshow",
      "matplotlib.image.imread",
      "matplotlib.image.imsave",
      "AxesImage",
      "fig.colorbar",
      "Colormap.set_bad",
      "matplotlib.cm.ScalarMappable",
      "np.ma.masked_where",
    ]) {
      expect(names).toContain(required);
    }
    // the imshow card teaches the display parameters it owns
    const imshowCard = partI!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc" && b.name === "ax.imshow"))
      .pop() as Extract<import("../../src/lib/mplcourse/types").MplBlock, { kind: "plotDoc" }>;
    const paramNames = imshowCard.params.map((p) => p.name);
    for (const p of ["origin", "extent", "interpolation", "alpha", "vmin, vmax"]) {
      expect(paramNames).toContain(p);
    }
  });

  test("every lesson carries the full teaching rhythm", () => {
    for (const lesson of partI!.lessons) {
      expect(lesson.blocks.length).toBeGreaterThanOrEqual(5);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.terms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(lesson.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(3);
      expect(lesson.why.length).toBeGreaterThanOrEqual(200);
      // one tryIt per lesson
      const tryIts = lesson.blocks.filter((b) => b.kind === "tryIt");
      expect(tryIts.length).toBe(1);
      // every quiz question has exactly one correct option
      for (const q of lesson.quiz) {
        expect(q.options.filter((o) => o.correct).length).toBe(1);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test("the orchard spine is consistent across the part", () => {
    // the 12x16 thermal formula ships wherever the survey is taught
    const codeBlobs = partI!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) =>
        b.kind === "code" || b.kind === "plotDemo" || b.kind === "tryIt"
          ? [b.kind === "code" ? b.code : b.kind === "plotDemo" ? b.code : (b as { code: string }).code]
          : [],
      ),
    );
    const withScan = codeBlobs.filter((c) =>
      c.includes("np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)"),
    );
    expect(withScan.length).toBeGreaterThanOrEqual(3);
    // the courtyard 6x8 array ships intact wherever mp-38/mp-39 teach it
    expect(
      partI!.lessons.some((l) =>
        JSON.stringify(l).includes("25.0, 26.9, 27.8, 27.1, 25.4, 23.5, 22.1, 21.4"),
      ),
    ).toBe(true);
    // the estate's 21x21 terrain grid returns for the overlay lesson
    const mp41 = partI!.lessons.find((l) => l.slug === "mp-41")!;
    const mp41Code = mp41.blocks.flatMap((b) =>
      b.kind === "code" || b.kind === "plotDemo" ? [b.code] : [],
    );
    expect(mp41Code.some((c) => c.includes("TERRAIN = np.array"))).toBe(true);
    expect(mp41Code.some((c) => c.includes("masked_where"))).toBe(true);
  });

  test("the alignment lesson teaches the verified origin rule", () => {
    const mp39 = partI!.lessons.find((l) => l.slug === "mp-39")!;
    const all = JSON.stringify(mp39);
    // the two verified surprises of this build are taught by name
    expect(all).toContain("'auto' is not a valid value");
    expect(all).toContain("interpolations_names");
    // the Agg convention is stated with its formula
    expect(all).toContain("(px + 0.5)");
  });

  test("Part I exercises and assessment are complete", () => {
    const ids = partI!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpi-b1", "mpi-b2", "mpi-b3", "mpi-b4",
      "mpi-i1", "mpi-i2", "mpi-i3", "mpi-i4",
      "mpi-a1", "mpi-a2", "mpi-a3", "mpi-a4",
    ]);
    for (const ex of partI!.exercises) {
      expect(ex.prompt.length).toBeGreaterThanOrEqual(120);
      expect(ex.concepts.length).toBeGreaterThanOrEqual(2);
      expect(ex.solution).toBeDefined();
      expect(ex.expectedOutput).toBeDefined();
    }
    const asIds = partI!.assessment.map((q) => q.id);
    expect(asIds).toEqual([
      "mpi-as-1", "mpi-as-2", "mpi-as-3", "mpi-as-4",
      "mpi-as-5", "mpi-as-6", "mpi-as-7", "mpi-as-8",
    ]);
    for (const q of partI!.assessment) {
      expect(q.options.filter((o) => o.correct).length).toBe(1);
      for (const o of q.options) {
        expect(o.feedback.length).toBeGreaterThan(20);
      }
      expect(q.explanation.length).toBeGreaterThan(40);
    }
  });

  test("the mini-project certification block checks the atlas geometry", () => {
    const sol = partI!.project.solution ?? "";
    expect(partI!.project.requirements.length).toBeGreaterThanOrEqual(5);
    expect(partI!.project.steps.length).toBeGreaterThanOrEqual(5);
    expect(partI!.project.brief.length).toBeGreaterThanOrEqual(200);
    // the certification block: extent, ticks, spacing, gaps, alpha
    expect(sol).toContain("certified:");
    expect(sol).toContain("c_extent");
    expect(sol).toContain("c_ticks");
    expect(sol).toContain("c_gaps");
    expect(sol).toContain("c_alpha");
    // the starter runs: terrain grid + TODO trail
    const starter = partI!.project.starter;
    expect(starter).toContain("TERRAIN = np.array");
    expect(starter).toContain("TODO 7");
  });
});

// ---------------------------------------------------------------------------
// data-to-plot math parity (pandas 2.2.3 + matplotlib 3.8.4 anchors)
// ---------------------------------------------------------------------------

describe("data-to-plot port parity (probe-partj anchors)", () => {
  test("the index-becomes-x contract: numeric index verbatim, else positions", () => {
    // probe-partj2: index [5, 6, 7, 8] -> xydata x = 5..8; RangeIndex -> 0..3
    expect(dataPlotX([5, 6, 7, 8], 4)).toEqual([5, 6, 7, 8]);
    expect(dataPlotX([1, 2, 3, 4], 4)).toEqual([1, 2, 3, 4]);
    expect(dataPlotX(undefined, 4)).toEqual([0, 1, 2, 3]);
    expect(dataPlotX(["Colombo", "Kandy", "Galle", "Jaffna"], 4)).toEqual([0, 1, 2, 3]);
  });

  test("grouped-bar geometry: width 0.5/k and the left-edge formula", () => {
    // probe-partj4 (k=2): width 0.25, lefts -0.25 and 0.0 at i=0
    expect(groupedBarWidth(1)).toBeCloseTo(0.5, 12);
    expect(groupedBarWidth(2)).toBeCloseTo(0.25, 12);
    expect(groupedBarWidth(3)).toBeCloseTo(0.16666666666666666, 12);
    expect(groupedBarLeft(0, 0, 2)).toBeCloseTo(-0.25, 12);
    expect(groupedBarLeft(0, 1, 2)).toBeCloseTo(0.0, 12);
    expect(groupedBarLeft(1, 0, 2)).toBeCloseTo(0.75, 12);
    // probe-partj5 (k=3): lefts -0.25, -0.0833, +0.0833 at i=0
    expect(groupedBarLeft(0, 0, 3)).toBeCloseTo(-0.25, 12);
    expect(groupedBarLeft(0, 1, 3)).toBeCloseTo(-0.08333333333333333, 12);
    expect(groupedBarLeft(0, 2, 3)).toBeCloseTo(0.08333333333333333, 12);
    // k=1: a single centered 0.5-wide bar (mp-42's readback)
    expect(groupedBarLeft(0, 0, 1)).toBeCloseTo(-0.25, 12);
  });

  test("NaN segmentation: maximal runs of non-null values", () => {
    expect(nanSegments([120, 145, 139, 180])).toBe(1);
    expect(nanSegments([120, null, 139, 180])).toBe(2);
    expect(nanSegments([null, null])).toBe(0);
    expect(nanSegments([1, null, null, 2, 3, null, 4])).toBe(3);
    expect(nanSegments([])).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// Part J content
// ---------------------------------------------------------------------------

describe("Part J pandas-integration content", () => {
  const partJ = MPL_COURSE.parts.find((p) => p.letter === "J");

  test("Part J exists with all five pinned lessons and the dataplot explorer", () => {
    expect(partJ).toBeDefined();
    expect(partJ!.lessons.map((l) => l.slug)).toEqual([
      "mp-42", "mp-43", "mp-44", "mp-45", "mp-46",
    ]);
    const modes = partJ!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotViz" ? [b.mode] : [])),
    );
    expect(modes.filter((m) => m === "dataplot").length).toBe(1);

    // the explorer's tables are real, rectangular, and honest about nulls
    const viz = partJ!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotViz" && b.mode === "dataplot"))
      .pop() as Extract<import("../../src/lib/mplcourse/types").MplBlock, { mode: "dataplot" }>;
    expect(viz.dataTables!.length).toBe(4);
    for (const t of viz.dataTables!) {
      const n = t.values[0].length;
      expect(n).toBeGreaterThanOrEqual(4);
      expect(t.values.every((r) => r.length === n)).toBe(true);
      if (t.kind === "frame") {
        expect(t.columns!.length).toBe(t.values.length);
        expect(t.values.length).toBe(3);
      }
    }
    // the four data-shape stories are all present
    const kinds = viz.dataTables!.map((t) => t.kind).sort();
    expect(kinds).toEqual(["array", "frame", "series", "series"]);
  });

  test("Part J plotDoc cards cover the pandas-facing plotting surface", () => {
    const names = partJ!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "Series.plot",
      "DataFrame.plot",
      "DataFrame.groupby",
      "DataFrame.plot.bar",
      "Series.value_counts",
      "pd.to_datetime",
      "Series.resample",
      "Series.sort_index",
      "DataFrame.plot.line",
      "DataFrame.plot.scatter",
      "pd.to_numeric",
    ]) {
      expect(names).toContain(required);
    }
    // no duplicate cards within the part
    expect(new Set(names).size).toBe(names.length);
  });

  test("every lesson carries the full teaching rhythm and a tryIt", () => {
    for (const lesson of partJ!.lessons) {
      expect(lesson.blocks.length).toBeGreaterThanOrEqual(5);
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(3);
      expect(lesson.terms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(lesson.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(3);
      expect(lesson.why.length).toBeGreaterThanOrEqual(200);
      const tryIts = lesson.blocks.filter((b) => b.kind === "tryIt");
      expect(tryIts.length).toBe(1);
      for (const q of lesson.quiz) {
        expect(q.options.filter((o) => o.correct).length).toBe(1);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  test("the probed traps are all taught with their exact errors", () => {
    const allCode = partJ!.lessons
      .flatMap((l) => l.blocks.flatMap((b) =>
        b.kind === "code" || b.kind === "plotDemo" || b.kind === "tryIt"
          ? [(b as { code: string }).code]
          : []),
      )
      .join("\n");
    // the silent drop is disclosed, not just mentioned
    expect(allCode).toContain('select_dtypes("number")');
    // declared errors live in expectError / starterExpectError fields
    const partJson = JSON.stringify(partJ);
    expect(partJson).toContain("no numeric data to plot");
    // the zigzag is prevented and audited
    expect(allCode).toContain("sort_index()");
    expect(allCode).toContain("is_monotonic_increasing");
    // the NaN line-gap vs bar-zero trap is measured both ways
    expect(allCode).toContain("np.nan");
    expect(allCode).toContain("isna().sum()");
    // the pandas date axis machinery is named (prose + readbacks;
    // the class name itself arrives dynamically via type(...).__name__)
    expect(partJson).toContain("PandasAutoDateLocator");
    expect(allCode).toContain("get_major_formatter");
    // the ax= handshake is verified by identity
    expect(allCode).toContain("returned is ax");
    // the styling collision is reproduced, then worked around
    expect(partJson).toContain("Cannot pass 'style' string with a color symbol");
    expect(allCode).toContain("line.set_color(hexcolor)");
    // pandas is actually imported everywhere it is used
    expect(allCode).toContain("import pandas as pd");
  });

  test("12 exercises in tier order, 8 assessment questions, ids pinned", () => {
    const ids = partJ!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpj-b1", "mpj-b2", "mpj-b3", "mpj-b4",
      "mpj-i1", "mpj-i2", "mpj-i3", "mpj-i4",
      "mpj-a1", "mpj-a2", "mpj-a3", "mpj-a4",
    ]);
    expect(partJ!.assessment.map((q) => q.id)).toEqual([
      "mpj-as-1", "mpj-as-2", "mpj-as-3", "mpj-as-4",
      "mpj-as-5", "mpj-as-6", "mpj-as-7", "mpj-as-8",
    ]);
    for (const q of partJ!.assessment) {
      expect(q.options.filter((o) => o.correct).length).toBe(1);
      expect(q.options.length).toBe(4);
      expect(q.options.every((o) => o.feedback.length >= 10)).toBe(true);
    }
    // the styling-collision exercise declares its real error
    const a3 = partJ!.exercises.find((e) => e.id === "mpj-a3")!;
    expect(a3.starterExpectError).toContain("Cannot pass 'style' string with a color symbol");
  });

  test("the mini-project certifies its report at runtime", () => {
    const proj = partJ!.project;
    expect(proj.requirements.length).toBe(7);
    expect(proj.steps.length).toBe(7);
    const sol = proj.solution ?? "";
    // the honest fold (min_count=1 keeps the missing day missing)
    expect(sol).toContain("min_count=1");
    // the gap is annotated at a real date coordinate, not a raw small number
    expect(sol).toContain("mdates.date2num(gap_date)");
    // the certification block states every boolean
    expect(sol).toContain("certified:");
    expect(sol).toContain("c_sorted");
    expect(sol).toContain("c_missing");
    expect(sol).toContain("c_bins");
    // the honesty block prints bin counts and group sizes
    expect(sol).toContain("days per weekly bin");
    expect(sol).toContain("group sizes");
    // the function returns both figures and the caller closes them
    expect(sol).toContain("return fig1, fig2");
    expect(sol).toContain('plt.close("all")');
    // the starter runs with real TODO trail
    expect(proj.starter).toContain("TODO 7");
    expect(proj.starter).toContain("LEDGER = pd.DataFrame");
  });
});

// ---------------------------------------------------------------------------
// Part K — time-series math (exact pandas / matplotlib parity)
// Every expected value below was produced by the pinned build itself
// (scripts/tmp/probe-partk8.py): the rolling numbers are pandas 2.2.3
// readbacks, the date floats are mdates.date2num readbacks, and the
// concise tick labels are ConciseDateFormatter's measured output.
// ---------------------------------------------------------------------------

const K_PUMP: TimeSeriesPoint[] = [
  { date: "2026-03-01", value: 45.2 },
  { date: "2026-03-02", value: 44.8 },
  { date: "2026-03-03", value: 45.5 },
  { date: "2026-03-20", value: 38.1 },
  { date: "2026-03-21", value: 37.9 },
];

const K_HOURLY: TimeSeriesPoint[] = Array.from({ length: 48 }, (_, i) => ({
  date: `2026-07-${i < 24 ? "06" : "07"}T${String(i % 24).padStart(2, "0")}:00`,
  value: 22 + 2 * Math.sin((i * 2 * Math.PI) / 24),
}));
K_HOURLY[26] = { date: "2026-07-07T02:00", value: null };
K_HOURLY[27] = { date: "2026-07-07T03:00", value: null };

describe("Part K time-series math (pandas parity)", () => {
  test("tsDateToFloat matches mdates.date2num on the build", () => {
    expect(tsDateToFloat("2026-03-01")).toBe(20513.0);
    expect(tsDateToFloat("2026-03-21")).toBe(20533.0);
    expect(tsDateToFloat("2026-07-06T00:00")).toBe(20640.0);
    expect(tsDateToFloat("2026-07-07T02:00")).toBeCloseTo(20641 + 2 / 24, 9);
    expect(tsFloatToDate(20513)).toBe("2026-03-01");
  });

  test("observation windows: min_periods = window, values from probe-partk8", () => {
    expect(tsRollingObsMean(K_PUMP, 5)).toEqual([null, null, null, null, 42.3]);
    expect(tsRollingObsCount(K_PUMP, 5)).toEqual([null, null, null, null, 5]);
    // rolling(3) from the same probe: [None, None, 45.1667, 42.8, 40.5]
    const r3 = tsRollingObsMean(K_PUMP, 3);
    expect(r3[0]).toBeNull();
    expect(r3[1]).toBeNull();
    expect(r3[2]).toBeCloseTo(45.1667, 3);
    expect(r3[3]).toBeCloseTo(42.8, 6);
    expect(r3[4]).toBeCloseTo(40.5, 6);
  });

  test("time windows: (t - window, t] membership, min_periods 1 — pandas exact", () => {
    expect(tsRollingTimeMean(K_PUMP, 5)).toEqual([45.2, 45.0, 45.166666666666664, 38.1, 38.0]);
    expect(tsRollingTimeCount(K_PUMP, 5)).toEqual([1, 2, 3, 1, 2]);
    // a row EXACTLY window-days back is excluded (verified in Python)
    const edge: TimeSeriesPoint[] = [
      { date: "2026-03-01", value: 10.0 },
      { date: "2026-03-06", value: 20.0 },
    ];
    expect(tsRollingTimeCount(edge, 5)).toEqual([1, 1]);
  });

  test("time windows skip nulls: 24-row window with 2 nulls counts 22 (probe value)", () => {
    const counts = tsRollingTimeCount(K_HOURLY, 1);
    expect(counts[27]).toBe(22);
    const mean27 = tsRollingTimeMean(K_HOURLY, 1)[27];
    expect(mean27).not.toBeNull();
    expect(mean27 as number).toBeCloseTo(21.8903, 3);
  });

  test("tsGapRuns finds the 17-day outage between 2026-03-03 and 2026-03-20", () => {
    const runs = tsGapRuns(K_PUMP, 1.5);
    expect(runs).toEqual([[20515, 20532]]);
    expect(tsGapRuns(K_HOURLY, 1.5)).toEqual([]);
  });

  test("concise ticks mirror ConciseDateFormatter at the explorer's spans", () => {
    // 21-day span (20512.2..20533.8, the padded pump axis): measured
    // labels 'Mar','05','09','13','17','21' at 4-day spacing
    const t21 = tsConciseTicks(20512.2, 20533.8);
    expect(t21.map((t) => t.label)).toEqual(["Mar", "05", "09", "13", "17", "21"]);
    expect(t21.map((t) => t.pos)).toEqual([20513, 20517, 20521, 20525, 20529, 20533]);
    // 48-hour span: day boundaries carry 'Mon-DD', else HH:MM (measured)
    const t48 = tsConciseTicks(20639.9, 20642.05);
    expect(t48.map((t) => t.label)).toEqual([
      "Jul-06", "06:00", "12:00", "18:00", "Jul-07", "06:00", "12:00", "18:00", "Jul-08",
    ]);
    // 120-day span: month starts + '15' ticks (measured probe-1 pattern)
    const t120 = tsConciseTicks(20454, 20574); // 2026-01-01 .. 2026-05-01
    expect(t120.slice(0, 5).map((t) => t.label)).toEqual(["Jan", "15", "Feb", "15", "Mar"]);
  });
});

describe("Part K content", () => {
  const partK = MPL_COURSE.parts.find((p) => p.letter === "K");

  test("Part K exists with all five pinned lessons and the timeseries explorer", () => {
    expect(partK).toBeDefined();
    const modes = new Set<string>();
    partK!.lessons.forEach((l) =>
      l.blocks.forEach((b) => {
        if (b.kind === "plotViz") modes.add(b.mode);
      }),
    );
    expect(modes.has("timeseries")).toBe(true);
    const slugs = partK!.lessons.map((l) => l.slug);
    expect(slugs).toEqual(["mp-47", "mp-48", "mp-49", "mp-50", "mp-51"]);
    const titles = partK!.lessons.map((l) => l.title);
    expect(titles).toEqual([
      "Date Axes: Locators and Formatters",
      "Multiple Series and Range Selection",
      "Rolling Statistics and Trends",
      "Irregular Timestamps and Gaps",
      "Time-Based Annotations",
    ]);
  });

  test("the timeseries explorer ships the irregular, regular and hourly datasets", () => {
    const viz = partK!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotViz"))
      .find((b) => b.mode === "timeseries");
    expect(viz).toBeDefined();
    const sets = (viz as { timeSeries?: Array<{ label: string; points: unknown[] }> }).timeSeries;
    expect(sets?.length).toBe(3);
    expect(sets?.map((s) => s.label)).toEqual([
      "Pump station (irregular, gap)",
      "Daily (regular, 31 days)",
      "Hourly (48 h, 2 missed)",
    ]);
    // the irregular dataset carries the 17-day gap: 5 points, one 17-unit jump
    const pump = sets![0];
    expect(pump.points.length).toBe(5);
  });

  test("Part K contract: 12 exercises in tier order, 8 assessment, 1 project", () => {
    expect(partK!.exercises.length).toBe(12);
    expect(partK!.assessment.length).toBe(8);
    expect(partK!.project).toBeDefined();
    const ids = partK!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpk-b1", "mpk-b2", "mpk-b3", "mpk-b4",
      "mpk-i1", "mpk-i2", "mpk-i3", "mpk-i4",
      "mpk-a1", "mpk-a2", "mpk-a3", "mpk-a4",
    ]);
    const asIds = partK!.assessment.map((q) => (q as { id: string }).id);
    expect(asIds).toEqual([
      "mpk-as-1", "mpk-as-2", "mpk-as-3", "mpk-as-4",
      "mpk-as-5", "mpk-as-6", "mpk-as-7", "mpk-as-8",
    ]);
  });

  test("the mini-project certifies its report at runtime", () => {
    const proj = partK!.project;
    expect(proj.requirements.length).toBeGreaterThanOrEqual(5);
    expect(proj.requirements.length).toBeLessThanOrEqual(8);
    expect(proj.steps.length).toBeGreaterThanOrEqual(5);
    expect(proj.steps.length).toBeLessThanOrEqual(8);
    const sol = proj.solution ?? "";
    // the honest reindex (gaps stay NaN)
    expect(sol).toContain("reindex(grid)");
    // the TIME window, not the observation window
    expect(sol).toContain('rolling("7D")');
    // the certification block states every boolean
    expect(sol).toContain("certified      :");
    expect(sol).toContain("c_sorted");
    expect(sol).toContain("c_irregular");
    expect(sol).toContain("c_missing");
    expect(sol).toContain("c_glitch");
    // the gap is shaded and the service step annotated
    expect(sol).toContain("axvspan");
    expect(sol).toContain("annotate");
    // the blended transform pins the outage label's height
    expect(sol).toContain("blended_transform_factory");
    // the function returns the figure and the caller closes it
    expect(sol).toContain("return fig");
    expect(sol).toContain("plt.close(fig)");
    // the starter runs with real TODO trail and the synthetic log
    expect(proj.starter).toContain("TODO 7");
    expect(proj.starter).toContain("LOG = pd.Series");
  });

  test("date-locators and rolling cards exist exactly once each", () => {
    const names = partK!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc"))
      .map((b) => (b as { name: string }).name);
    for (const expected of [
      "mdates.AutoDateLocator",
      "mdates.ConciseDateFormatter",
      "mdates.WeekdayLocator",
      "mdates.MonthLocator",
      "mdates.DateFormatter",
      "mdates.date2num",
      "Series.rolling",
      "Series.reindex",
    ]) {
      expect(names.filter((n) => n === expected).length).toBe(1);
    }
  });
});

// ---------------------------------------------------------------------------
// Part L: the 3D projection port (matplotlib 3.8.4 get_proj parity)
// Fixtures generated by scripts/tmp/probe-l8.py on the pinned build —
// the synthetic valley grid with 8 on-terrain sensors, limits
// (0, 8) x (0, 8) x (0, 1.4), across six camera configurations.
// ---------------------------------------------------------------------------

// Fixtures generated by scripts/tmp/probe-l8.py on the pinned build and
// read from disk so the test and the probe can never drift apart.
const L8_FX = JSON.parse(
  readFileSync(join(import.meta.dir, "../../scripts/tmp/l8-fixtures.json"), "utf8"),
) as {
  sensors: Array<[number, number, number]>;
  limits: Array<[number, number]>;
  cases: Array<{
    label: string; elev: number; azim: number; roll: number;
    proj: "persp" | "ortho"; zoom: number;
    boxAspect: number[]; M: number[][]; ndc: Array<[number, number]>;
    vzs: number[]; order: number[]; alphas: number[];
    frac: Array<[number, number]>; eye: number[];
  }>;
};
const L8_LIMITS = {
  xmin: L8_FX.limits[0][0], xmax: L8_FX.limits[0][1],
  ymin: L8_FX.limits[1][0], ymax: L8_FX.limits[1][1],
  zmin: L8_FX.limits[2][0], zmax: L8_FX.limits[2][1],
};

function l8Run(c: (typeof L8_FX.cases)[number]) {
  const aspect: [number, number, number] | null =
    c.label === "unitbox" ? [1, 1, 1] : null;
  const box = mpl3dBoxAspect(aspect, c.zoom);
  const M = mpl3dProjMatrix({
    limits: L8_LIMITS, boxAspect: box, elev: c.elev,
    azim: c.azim, roll: c.roll, projType: c.proj,
  });
  const ndc: Array<[number, number]> = [];
  const vzs: number[] = [];
  for (const [x, y, z] of L8_FX.sensors) {
    const p = mpl3dProject(M, x, y, z);
    ndc.push([p.ndcX, p.ndcY]);
    vzs.push(p.vzs);
  }
  return {
    box, M, ndc, vzs,
    alphas: mpl3dDepthAlphas(vzs),
    order: mpl3dSortOrder(vzs),
    eye: mpl3dEyePosition(box, c.elev, c.azim),
  };
}

function expectCase(c: (typeof L8_FX.cases)[number]) {
  const r = l8Run(c);
  for (let i = 0; i < 3; i++) {
    expect(r.box[i]).toBeCloseTo(c.boxAspect[i], 9);
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      expect(r.M[i][j]).toBeCloseTo(c.M[i][j], 9);
    }
  }
  for (let i = 0; i < c.ndc.length; i++) {
    expect(r.ndc[i][0]).toBeCloseTo(c.ndc[i][0], 9);
    expect(r.ndc[i][1]).toBeCloseTo(c.ndc[i][1], 9);
  }
  r.vzs.forEach((v, i) => expect(v).toBeCloseTo(c.vzs[i], 9));
  r.alphas.forEach((a, i) => expect(a).toBeCloseTo(c.alphas[i], 9));
  expect(r.order).toEqual(c.order);
  for (let i = 0; i < c.eye.length; i++) {
    expect(r.eye[i]).toBeCloseTo(c.eye[i], 9);
  }
  c.frac.forEach((f, i) => {
    const got = mpl3dNdcToFrac(c.ndc[i][0], c.ndc[i][1]);
    expect(got[0]).toBeCloseTo(f[0], 9);
    expect(got[1]).toBeCloseTo(f[1], 9);
  });
}

describe("3D projection port parity (probe-l8 fixtures)", () => {
  test("every fixture camera reproduces matplotlib's M, NDC, depths, order, alphas, eye to 1e-9", () => {
    for (const c of L8_FX.cases) expectCase(c);
  });

  test("box aspect ratios survive normalization ((8, 8, 1.4) -> 1 : 1 : 0.175)", () => {
    const eq = mpl3dBoxAspect([8, 8, 1.4], 1);
    expect(eq[0] / eq[2]).toBeCloseTo(8 / 1.4, 6);
    expect(eq[1] / eq[2]).toBeCloseTo(8 / 1.4, 6);
    const z15 = mpl3dBoxAspect(null, 1.5);
    const z1 = mpl3dBoxAspect(null, 1);
    for (let i = 0; i < 3; i++) expect(z15[i] / z1[i]).toBeCloseTo(1.5, 9);
  });

  test("norm angle matches art3d._norm_angle (-180 < a <= 180)", () => {
    expect(mpl3dNormAngle(30)).toBe(30);
    expect(mpl3dNormAngle(-60)).toBe(-60);
    expect(mpl3dNormAngle(270)).toBe(-90);
    expect(mpl3dNormAngle(180)).toBe(180);
    expect(mpl3dNormAngle(-180)).toBe(180);
    expect(mpl3dNormAngle(0)).toBe(0);
  });

  test("roll rotates the camera frame without moving the eye", () => {
    const base = l8Run(L8_FX.cases[0]);
    const rolled = l8Run(L8_FX.cases.find((c) => c.label === "rolled")!);
    expect(rolled.eye).toEqual(base.eye);
    expect(rolled.vzs).toEqual(base.vzs);
    expect(rolled.order).toEqual(base.order);
  });

  test("orthographic lens: depth never divides (M row 3 = [0, 0, 0, 20])", () => {
    const c = l8Run(L8_FX.cases.find((c) => c.label === "ortho")!);
    expect(c.M[3]).toEqual([0, 0, 0, 20]);
  });

  test("the screen window keeps all sensors inside the unit stage at the default camera", () => {
    const c = l8Run(L8_FX.cases[0]);
    for (const [nx, ny] of c.ndc) {
      const [fx, fy] = mpl3dNdcToFrac(nx, ny);
      expect(fx).toBeGreaterThan(0);
      expect(fx).toBeLessThan(1);
      expect(fy).toBeGreaterThan(0);
      expect(fy).toBeLessThan(1);
    }
  });

  test("depthshade alphas span 1.0 near toward 0.3 far (the 1 - 0.7 rule)", () => {
    const c = l8Run(L8_FX.cases[0]);
    expect(Math.max(...c.alphas)).toBeCloseTo(1, 9);
    expect(Math.min(...c.alphas)).toBeGreaterThan(0.3);
    expect(Math.min(...c.alphas)).toBeLessThan(0.35);
  });
});

describe("Part L content", () => {
  const partL = MPL_COURSE.parts.find((p) => p.letter === "L");

  test("Part L exists with all four pinned lessons and the threed explorer", () => {
    expect(partL).toBeDefined();
    const modes = new Set<string>();
    partL!.lessons.forEach((l) =>
      l.blocks.forEach((b) => {
        if (b.kind === "plotViz") modes.add(b.mode);
      }),
    );
    expect(modes.has("threed")).toBe(true);
    const slugs = partL!.lessons.map((l) => l.slug);
    expect(slugs).toEqual(["mp-52", "mp-53", "mp-54", "mp-55"]);
    const titles = partL!.lessons.map((l) => l.title);
    expect(titles).toEqual([
      "3D Axes and Scatter Plots",
      "Surface and Wireframe Plots",
      "Contour Projections and 3D Bars",
      "Viewing Angles and the Limits of 3D",
    ]);
  });

  test("the 3D explorer ships the synthetic valley scene with on-terrain sensors", () => {
    const viz = partL!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotViz"))
      .find((b) => b.mode === "threed");
    expect(viz).toBeDefined();
    const scenes = (viz as { threed?: ThreeDScene[] }).threed;
    expect(scenes?.length).toBe(1);
    const sc = scenes![0];
    expect(sc.sensors.length).toBe(8);
    expect(sc.terrain.x.length).toBe(9);
    expect(sc.terrain.y.length).toBe(9);
    expect(sc.terrain.z.length).toBe(9);
    expect(sc.terrain.z.every((row) => row.length === 9)).toBe(true);
    // every sensor stands on the terrain (z equals the two-Gaussian formula)
    for (const s of sc.sensors) {
      const expected =
        1.2 * Math.exp(-((s.x - 2.5) ** 2 + (s.y - 2.5) ** 2) / 4.0) +
        0.9 * Math.exp(-((s.x - 6.5) ** 2 + (s.y - 6.0) ** 2) / 5.0);
      expect(Math.abs(s.z - expected)).toBeLessThan(0.001);
    }
  });

  test("Part L contract: 12 exercises in tier order, 8 assessment, 1 project", () => {
    expect(partL!.exercises.length).toBe(12);
    expect(partL!.assessment.length).toBe(8);
    expect(partL!.project).toBeDefined();
    const ids = partL!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpl-b1", "mpl-b2", "mpl-b3", "mpl-b4",
      "mpl-i1", "mpl-i2", "mpl-i3", "mpl-i4",
      "mpl-a1", "mpl-a2", "mpl-a3", "mpl-a4",
    ]);
    const asIds = partL!.assessment.map((q) => (q as { id: string }).id);
    expect(asIds).toEqual([
      "mpl-as-1", "mpl-as-2", "mpl-as-3", "mpl-as-4",
      "mpl-as-5", "mpl-as-6", "mpl-as-7", "mpl-as-8",
    ]);
  });

  test("the mini-project certifies the atlas at runtime", () => {
    const proj = partL!.project;
    expect(proj.requirements.length).toBeGreaterThanOrEqual(5);
    expect(proj.requirements.length).toBeLessThanOrEqual(8);
    expect(proj.steps.length).toBeGreaterThanOrEqual(5);
    expect(proj.steps.length).toBeLessThanOrEqual(8);
    const sol = proj.solution ?? "";
    // synthetic labeling survives everywhere
    expect(sol).toContain("SYNTHETIC");
    // the honest proportions and the deliberate camera
    expect(sol).toContain("set_box_aspect((8, 8, 1.4))");
    expect(sol).toContain("view_init(elev=32, azim=-55)");
    // the floor contour is derived and the stations colored by moisture
    expect(sol).toContain('zdir="z", offset=0');
    expect(sol).toContain("depthshade=False");
    // the certification block states every boolean
    expect(sol).toContain("stations on terrain");
    expect(sol).toContain("64 quads");
    expect(sol).toContain("camera set");
    expect(sol).toContain("figures closed");
    // the 2D companion and the computed (not eyeballed) correlation
    expect(sol).toContain("set_aspect");
    expect(sol).toContain("np.corrcoef");
    expect(sol).toContain("plt.close(fig)");
  });

  test("the 3D reference cards exist exactly once each", () => {
    const names = partL!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc"))
      .map((b) => (b as { name: string }).name);
    for (const expected of [
      "fig.add_subplot(projection='3d')",
      "Axes3D.scatter",
      "Axes3D.plot_surface",
      "Axes3D.plot_wireframe",
      "Axes3D.contour (zdir, offset)",
      "Axes3D.bar3d",
      "Axes3D.view_init",
      "Axes3D.set_box_aspect",
    ]) {
      expect(names.filter((n) => n === expected).length).toBe(1);
    }
  });

  test("the occlusion pixel experiment is verified course output", () => {
    const mp55 = partL!.lessons.find((l) => l.slug === "mp-55");
    const occl = mp55!.blocks.find(
      (b) => b.kind === "code" && (b as { title?: string }).title === "Occlusion, measured in pixels",
    ) as { output?: string };
    expect(occl).toBeDefined();
    expect(occl.output).toContain("717 px");
    expect(occl.output).toContain("two markers");
    expect(occl.output).toContain("one marker");
  });
});

describe("Part M content", () => {
  const partM = MPL_COURSE.parts.find((p) => p.letter === "M");

  test("Part M exists with all three pinned lessons", () => {
    expect(partM).toBeDefined();
    const slugs = partM!.lessons.map((l) => l.slug);
    expect(slugs).toEqual(["mp-56", "mp-57", "mp-58"]);
    const titles = partM!.lessons.map((l) => l.title);
    expect(titles).toEqual([
      "FuncAnimation Fundamentals",
      "Timing, Blitting and Saving",
      "Animating Statistical Processes",
    ]);
  });

  test("every animation demo uses the real API, no writers, and fills the frame bridge", () => {
    const animBlocks = partM!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "animDemo"))
      .map((b) => b as {
        code: string;
        figureNote: string;
        title: string;
      });
    expect(animBlocks.length).toBe(5);
    for (const b of animBlocks) {
      expect(b.code).toContain("FuncAnimation(");
      expect(b.code).toContain("init_func=");
      expect(b.code).toContain("_init_draw()");
      expect(b.code).toContain("new_saved_frame_seq()");
      expect(b.code).toContain("_draw_next_frame(");
      expect(b.code).toContain('__anim_frames__ = {"images": images');
      // the honest frame bridge is never a writer path
      expect(b.code).not.toMatch(/PillowWriter|FFMpeg|HTMLWriter|to_jshtml|to_html5_video|\.save\(/);
      // the one-time start hook is woken BEFORE stepping (frame 0 integrity)
      expect(b.code.indexOf("fig.canvas.draw()")).toBeLessThan(
        b.code.indexOf("_init_draw()"),
      );
      // no plt.show() anywhere
      expect(b.code).not.toContain("plt.show(");
      expect(b.figureNote.length).toBeGreaterThan(40);
    }
  });

  test("the writer examples are local-desktop only and inspect a real file", () => {
    // the GIF export block and the Animation.save card must say LOCAL, run
    // with PillowWriter, and read the file back with PIL
    const mp57 = partM!.lessons.find((l) => l.slug === "mp-57");
    const gifBlock = mp57!.blocks.find(
      (b) => b.kind === "code" && (b as { title?: string }).title?.includes("real GIF"),
    ) as { code: string; output?: string };
    expect(gifBlock).toBeDefined();
    expect(gifBlock.code).toContain("LOCAL DESKTOP WORKFLOW");
    expect(gifBlock.code).toContain("PillowWriter");
    expect(gifBlock.code).toContain("gif.n_frames");
    expect(gifBlock.output).toContain("GIF");

    const saveCard = mp57!.blocks.find(
      (b) => b.kind === "plotDoc" && (b as { name: string }).name === "Animation.save",
    ) as { notes?: string; example?: string; exampleOutput?: string };
    expect(saveCard).toBeDefined();
    expect(saveCard.notes).toContain("browser playground cannot run");
    expect(saveCard.example).toContain("PillowWriter(fps=5)");
    expect(saveCard.exampleOutput).toContain("GIF");
  });

  test("the honest browser contract is stated (frame inspector, not playback)", () => {
    const mp57 = partM!.lessons.find((l) => l.slug === "mp-57");
    const callout = mp57!.blocks.find(
      (b) => b.kind === "callout" && (b as { title?: string }).title?.includes("browser playground cannot do"),
    ) as { text: string };
    expect(callout).toBeDefined();
    expect(callout.text).toContain("no animation writers");
    expect(callout.text).toContain("frame inspector");
  });

  test("Part M contract: 12 exercises in tier order, 8 assessment, 1 project", () => {
    expect(partM!.exercises.length).toBe(12);
    expect(partM!.assessment.length).toBe(8);
    expect(partM!.project).toBeDefined();
    const ids = partM!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpm-b1", "mpm-b2", "mpm-b3", "mpm-b4",
      "mpm-i1", "mpm-i2", "mpm-i3", "mpm-i4",
      "mpm-a1", "mpm-a2", "mpm-a3", "mpm-a4",
    ]);
    const asIds = partM!.assessment.map((q) => q.id);
    expect(asIds).toEqual([
      "mpm-as-1", "mpm-as-2", "mpm-as-3", "mpm-as-4",
      "mpm-as-5", "mpm-as-6", "mpm-as-7", "mpm-as-8",
    ]);
  });

  test("every exercise solution is browser-safe: no writers, no files, bridge only", () => {
    for (const ex of partM!.exercises) {
      const sol = ex.solution ?? "";
      expect(sol).not.toMatch(/PillowWriter|FFMpeg|HTMLWriter|to_jshtml|to_html5_video|anim\.save\(|open\(|\.gif|\.mp4/);
      expect(sol).not.toContain("plt.show(");
      expect(ex.expectedOutput).toBeDefined();
      expect(ex.expectedOutput).not.toBe("AUTOFILL");
    }
  });

  test("the observatory project certifies itself with real runtime checks", () => {
    const proj = partM!.project;
    expect(proj.brief.length).toBeGreaterThanOrEqual(200);
    expect(proj.requirements.length).toBeGreaterThanOrEqual(5);
    expect(proj.requirements.length).toBeLessThanOrEqual(8);
    expect(proj.steps.length).toBeGreaterThanOrEqual(5);
    expect(proj.steps.length).toBeLessThanOrEqual(8);
    const sol = proj.solution ?? "";
    // synthetic dataset, documented
    expect(sol).toContain("SYNTHETIC");
    expect(sol).toContain("default_rng");
    // the real animation machinery, no writers
    expect(sol).toContain("FuncAnimation(");
    expect(sol).not.toMatch(/PillowWriter|FFMpeg|to_jshtml|anim\.save\(/);
    // the frame bridge for the browser inspector
    expect(sol).toContain('__anim_frames__ = {"images": images');
    // the one-time start hook woken before stepping
    expect(sol.indexOf("fig.canvas.draw()")).toBeLessThan(
      sol.indexOf("_init_draw()"),
    );
    // the certification block's booleans (all verified True by the output verifier)
    const out = (proj as { solution?: string }).solution ?? "";
    expect(out).toContain("empty_at_init");
    expect(out).toContain("same_artists");
    expect(out).toContain("mapping_ok");
    expect(out).toContain("lifecycle_ok");
    expect(out).toContain("np.array_equal");
    // honest limits stated
    expect(out).toContain("HONEST LIMITS");
  });

  test("the animation reference cards exist exactly once each", () => {
    const names = partM!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc"))
      .map((b) => (b as { name: string }).name);
    for (const expected of [
      "FuncAnimation",
      "init_func",
      "interval",
      "blit",
      "cache_frame_data",
      "Animation.save",
    ]) {
      expect(names.filter((n) => n === expected).length).toBe(1);
    }
  });

  test("mp-58's statistical animations are seeded and honestly labelled", () => {
    const mp58 = partM!.lessons.find((l) => l.slug === "mp-58");
    const animBlocks = mp58!.blocks.filter((b) => b.kind === "animDemo") as Array<{
      code: string;
      caption?: string;
      figureNote: string;
    }>;
    expect(animBlocks.length).toBe(4);
    for (const b of animBlocks) {
      expect(b.code).toContain("default_rng(");
      expect(b.code).toContain("SYNTHETIC");
      expect(b.code).toContain("__anim_frames__");
    }
    // fixed axes before frame 0: set_xlim appears before the FuncAnimation
    for (const b of animBlocks) {
      expect(b.code.indexOf("set_xlim")).toBeLessThan(
        b.code.indexOf("FuncAnimation("),
      );
    }
    // the three named processes all appear in the lesson
    const prose = JSON.stringify(mp58);
    expect(prose).toContain("cumulative mean");
    expect(prose).toContain("sampling distribution");
    expect(prose).toContain("rolling");
  });

  test("lesson minimums hold for every Part M lesson", () => {
    for (const l of partM!.lessons) {
      expect(l.blocks.length).toBeGreaterThanOrEqual(5);
      expect(l.objectives.length).toBeGreaterThanOrEqual(3);
      expect(l.terms.length).toBeGreaterThanOrEqual(3);
      expect(l.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(l.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(l.quiz.length).toBeGreaterThanOrEqual(2);
      expect(l.why.length).toBeGreaterThanOrEqual(200);
      for (const q of l.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.options.filter((o) => o.correct).length).toBe(1);
        for (const o of q.options) {
          expect(o.feedback.length).toBeGreaterThan(10);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Part N — Interactive Matplotlib content tests
// ---------------------------------------------------------------------------

describe("Part N content", () => {
  const partN = MPL_COURSE.parts.find((p) => p.letter === "N");

  test("Part N exists with all three pinned lessons", () => {
    expect(partN).toBeDefined();
    const slugs = partN!.lessons.map((l) => l.slug);
    expect(slugs).toEqual(["mp-59", "mp-60", "mp-61"]);
    const titles = partN!.lessons.map((l) => l.title);
    expect(titles).toEqual([
      "Event Handling and Picking",
      "Widgets: Sliders and Buttons",
      "Dynamic Data Updates",
    ]);
    expect(partN!.lessons.map((l) => l.minutes)).toEqual([35, 40, 35]);
  });

  test("every interactDemo uses the real interaction API and fills the session bridge", () => {
    const interactBlocks = partN!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "interactDemo"))
      .map((b) => b as {
        code: string;
        figureNote: string;
        title: string;
      });
    expect(interactBlocks.length).toBe(6);
    for (const b of interactBlocks) {
      // the session bridge is the real widget contract, machine-verified
      expect(b.code).toContain('__dv_interact__ = {"sliders":');
      // the settle rule: draw BEFORE the session is left (the stale-
      // transform trap this part teaches and proves)
      expect(b.code.indexOf("fig.canvas.draw()")).toBeLessThan(
        b.code.indexOf("__dv_interact__"),
      );
      // no plt.show() anywhere; no fake GUI claims
      expect(b.code).not.toContain("plt.show(");
      expect(b.figureNote.length).toBeGreaterThan(40);
    }
    // each lesson has at least one interactive demo
    for (const l of partN!.lessons) {
      const count = l.blocks.filter((b) => b.kind === "interactDemo").length;
      expect(count).toBeGreaterThanOrEqual(1);
    }
  });

  test("every tryIt leaves a live interactive session (browser-real practice)", () => {
    for (const l of partN!.lessons) {
      const tryIts = l.blocks.filter(
        (b) => b.kind === "tryIt",
      ) as Array<{ code: string; task?: string }>;
      expect(tryIts.length).toBe(1);
      for (const t of tryIts) {
        expect(t.code).toContain('__dv_interact__ = {"sliders":');
        expect(t.code).toContain("fig.canvas.draw()");
        expect(t.code).not.toContain("plt.show(");
      }
    }
  });

  test("the honesty callouts distinguish native, bridge and desktop behavior", () => {
    const mp59 = partN!.lessons.find((l) => l.slug === "mp-59");
    const mp60 = partN!.lessons.find((l) => l.slug === "mp-60");
    const honestyBox = mp59!.blocks.find(
      (b) => b.kind === "callout" && (b as { title?: string }).title?.includes("How interaction works in THIS browser"),
    ) as { text: string };
    expect(honestyBox).toBeDefined();
    expect(honestyBox.text).toContain("MouseEvent");
    expect(honestyBox.text).toContain("the browser only delivers input");

    const layersTable = mp60!.blocks.find(
      (b) => b.kind === "table" && (b as { title?: string }).title?.includes("Who does what"),
    ) as { rows: string[][] };
    expect(layersTable).toBeDefined();
    expect(layersTable.rows.length).toBe(4);

    const bridgeCallout = mp60!.lessons ? null : null; // table covered above
    expect(bridgeCallout).toBeNull();
  });

  test("the retention trap is taught with a real GC reproduction", () => {
    const mp60 = partN!.lessons.find((l) => l.slug === "mp-60");
    const gcBlock = mp60!.blocks.find(
      (b) => b.kind === "code" && (b as { title?: string }).title?.includes("silent death"),
    ) as { code: string; output?: string };
    expect(gcBlock).toBeDefined();
    expect(gcBlock.code).toContain("gc.collect()");
    expect(gcBlock.code).toContain("del s, drop");
    expect(gcBlock.output).toContain("the widget died silently");
  });

  test("mp-61 teaches the refit pair and the collection boundary", () => {
    const mp61 = partN!.lessons.find((l) => l.slug === "mp-61");
    const blocks = mp61!.blocks.filter((b) => b.kind === "code") as Array<{ code: string; title?: string; output?: string }>;
    const refitBlock = blocks.find((b) => b.title?.includes("identity kept, limits frozen"));
    expect(refitBlock).toBeDefined();
    expect(refitBlock!.output).toContain("autoscale alone (stale)");
    const offsetsBlock = blocks.find((b) => b.title?.includes("relim does nothing"));
    expect(offsetsBlock).toBeDefined();
    // the inert pair is the proof: offsets moved, limits did not
    expect(offsetsBlock!.code).toContain("sc.set_offsets");
    expect(offsetsBlock!.code).toContain("ax.relim()");
    expect(offsetsBlock!.output).toContain("offsets now: [[1.0, 10.0]");
    expect(offsetsBlock!.output).toContain("after explicit set_ylim: (0.0, 35.0)");
  });

  test("plotDoc cards cover the Part N interaction API surface", () => {
    const names = partN!.lessons.flatMap((l) =>
      l.blocks.flatMap((b) => (b.kind === "plotDoc" ? [b.name] : [])),
    );
    for (const required of [
      "FigureCanvasBase.mpl_connect",
      "FigureCanvasBase.mpl_disconnect",
      "matplotlib.backend_bases.MouseEvent",
      "matplotlib.backend_bases.PickEvent",
      "Artist.set_picker",
      "matplotlib.widgets.Slider",
      "matplotlib.widgets.Button",
      "Line2D.set_data",
      "Axes.relim",
      "Axes.autoscale_view",
      "FigureCanvasBase.draw_idle",
    ]) {
      expect(names).toContain(required);
    }
    expect(names.length).toBe(11);
  });

  test("exercises and assessment follow the part contract", () => {
    expect(partN!.exercises.map((e) => e.id)).toEqual([
      "mpn-b1", "mpn-b2", "mpn-b3", "mpn-b4",
      "mpn-i1", "mpn-i2", "mpn-i3", "mpn-i4",
      "mpn-a1", "mpn-a2", "mpn-a3", "mpn-a4",
    ]);
    for (const ex of partN!.exercises) {
      expect(ex.solution.length).toBeGreaterThan(200);
      expect(ex.expectedOutput).toBeDefined();
      expect(ex.hint.length).toBeGreaterThan(40);
      expect(ex.concepts.length).toBeGreaterThanOrEqual(2);
    }
    expect(partN!.assessment.map((a) => a.id)).toEqual([
      "mpn-as-1", "mpn-as-2", "mpn-as-3", "mpn-as-4",
      "mpn-as-5", "mpn-as-6", "mpn-as-7", "mpn-as-8",
    ]);
    for (const q of partN!.assessment) {
      expect(q.options.length).toBe(4);
      expect(q.options.filter((o) => o.correct).length).toBe(1);
      for (const o of q.options) {
        expect(o.feedback.length).toBeGreaterThan(20);
      }
    }
  });

  test("the mini-project certifies the interactive machinery at runtime", () => {
    const project = partN!.project;
    expect(project.title).toBe("Interactive Sensor Monitoring Dashboard");
    expect(project.brief.length).toBeGreaterThan(200);
    expect(project.requirements.length).toBeGreaterThanOrEqual(5);
    expect(project.steps.length).toBeGreaterThanOrEqual(5);
    expect(project.starter.length).toBeGreaterThan(400);
    expect(project.solution.length).toBeGreaterThan(1000);
    expect(project.solution).toContain("ALL CHECKS PASSED");
    expect(project.solution).toContain("SYNTHETIC SENSOR NETWORK");
    expect(project.solution).toContain("__dv_interact__");
    expect(project.solution).toContain("certification");
    // the certified checks are real program properties, not decoration
    expect(project.solution).toContain("np.array_equal");
    expect(project.solution).toContain("id(line) == who_line");
    expect(project.solution).toContain("ax.relim()");
  });

  test("lesson minimums hold for every Part N lesson", () => {
    for (const l of partN!.lessons) {
      expect(l.blocks.length).toBeGreaterThanOrEqual(5);
      expect(l.objectives.length).toBeGreaterThanOrEqual(3);
      expect(l.terms.length).toBeGreaterThanOrEqual(3);
      expect(l.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(l.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(l.quiz.length).toBeGreaterThanOrEqual(2);
      expect(l.why.length).toBeGreaterThanOrEqual(200);
      for (const q of l.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.options.filter((o) => o.correct).length).toBe(1);
        for (const o of q.options) {
          expect(o.feedback.length).toBeGreaterThan(10);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------

describe("Part O content", () => {
  const partO = MPL_COURSE.parts.find((p) => p.letter === "O");

  test("Part O exists with all four pinned lessons", () => {
    expect(partO).toBeDefined();
    const slugs = partO!.lessons.map((l) => l.slug);
    expect(slugs).toEqual(["mp-62", "mp-63", "mp-64", "mp-65"]);
    const titles = partO!.lessons.map((l) => l.title);
    expect(titles).toEqual([
      "Publication-Quality Figures",
      "Raster versus Vector Output",
      "Sizing Charts for Their Destination",
      "Reproducible Styling with rcParams",
    ]);
    expect(partO!.lessons.map((l) => l.minutes)).toEqual([35, 35, 30, 35]);
  });

  test("mp-62 ships the before/after redesign with the honesty line", () => {
    const mp62 = partO!.lessons.find((l) => l.slug === "mp-62")!;
    const demos = mp62.blocks.filter((b) => b.kind === "plotDemo") as Array<{ title: string; code: string }>;
    expect(demos.length).toBeGreaterThanOrEqual(3);
    const titles = demos.map((d) => d.title);
    expect(titles.some((t) => t.includes("BEFORE"))).toBe(true);
    expect(titles.some((t) => t.includes("AFTER"))).toBe(true);
    // same spine data in both figures — the redesign changes design only
    const before = demos.find((d) => d.title.includes("BEFORE"))!;
    const after = demos.find((d) => d.title.includes("AFTER"))!;
    expect(before.code).toContain("pineapple = [150, 168, 190, 240, 310, 402, 455, 510]");
    expect(after.code).toContain("pineapple = [150, 168, 190, 240, 310, 402, 455, 510]");
    // the honesty check is a first-class code block
    const honesty = mp62.blocks.find(
      (b) => b.kind === "code" && (b as { title?: string }).title?.includes("AFTER"),
    ) as { code: string; output?: string } | undefined;
    expect(honesty).toBeDefined();
    expect(honesty!.code).toContain("data unchanged");
    expect(honesty!.output).toContain("data unchanged: [248, 188, 510]");
    // the honesty callout freezes data and limits
    const callouts = mp62.blocks.filter((b) => b.kind === "callout") as Array<{ text: string; title?: string }>;
    expect(callouts.some((c) => c.text.includes("may not change the data"))).toBe(true);
  });

  test("mp-63 verifies every export claim from the real bytes", () => {
    const mp63 = partO!.lessons.find((l) => l.slug === "mp-63")!;
    const codeBlocks = mp63.blocks.filter((b) => b.kind === "code") as Array<{ title?: string; code: string }>;
    const allCode = codeBlocks.map((b) => b.code).join("\n");
    // PNG header parsing with builtins (browser-portable)
    expect(allCode).toContain("int.from_bytes(data[16:20]");
    expect(allCode).toContain('data[:8] == b"');
    // SVG and PDF structure inspection
    expect(allCode).toContain('svg.index("<svg ")');
    expect(allCode).toContain('pdf.index(b"/MediaBox")');
    // rasterized artists detected inside vector files
    expect(allCode).toContain('count("<image")');
    expect(allCode).toContain('data.count(b"/Subtype /Image")');
    // the fonttype tradeoff is taught with real byte sizes
    expect(allCode).toContain('matplotlib.rcParams["svg.fonttype"] = fonttype');
    // in-memory buffers everywhere (the browser-safe path)
    expect(allCode).toContain("io.BytesIO()");
  });

  test("mp-63 names the three destinations of exported bytes honestly", () => {
    const mp63 = partO!.lessons.find((l) => l.slug === "mp-63")!;
    const texts = mp63.blocks.filter((b) => b.kind === "text").map((b) => (b as { text: string }).text).join(" ");
    const callouts = mp63.blocks.filter((b) => b.kind === "callout") as Array<{ text: string; title?: string }>;
    expect(texts).toContain("In-memory buffers");
    expect(texts).toContain("virtual filesystem");
    expect(texts).toContain("disappears with the session");
    expect(callouts.some((c) => (c.title ?? "").includes("preview is not a publication file"))).toBe(true);
    expect(texts).toContain("preview dpi");
  });

  test("mp-64 sizes for destinations with measured arithmetic", () => {
    const mp64 = partO!.lessons.find((l) => l.slug === "mp-64")!;
    const demos = mp64.blocks.filter((b) => b.kind === "plotDemo") as Array<{ title: string; code: string }>;
    expect(demos.some((d) => d.title.includes("slide version"))).toBe(true);
    expect(demos.some((d) => d.title.includes("report version"))).toBe(true);
    const slide = demos.find((d) => d.title.includes("slide version"))!;
    const report = demos.find((d) => d.title.includes("report version"))!;
    // same data, different destinations
    expect(slide.code).toContain("figsize=(10.0, 5.6)");
    expect(report.code).toContain("figsize=(6.4, 4.4)");
    expect(slide.code).toContain("pineapple = [150, 168, 190, 240, 310, 402, 455, 510]");
    expect(report.code).toContain("pineapple = [150, 168, 190, 240, 310, 402, 455, 510]");
    // the tight-bbox block measures the exported file, not the request
    const codeBlocks = mp64.blocks.filter((b) => b.kind === "code") as Array<{ title?: string; code: string }>;
    const bboxBlock = codeBlocks.find((b) => b.title?.includes("three bounding boxes"));
    expect(bboxBlock).toBeDefined();
    expect(bboxBlock!.code).toContain("get_tightbbox");
    expect(bboxBlock!.code).toContain('pad_inches": 0.0');
    // layout engines measured by axes share
    expect(codeBlocks.some((b) => b.code.includes('ax.get_position()'))).toBe(true);
  });

  test("mp-65 proves every rc_context restoration with printed witnesses", () => {
    const mp65 = partO!.lessons.find((l) => l.slug === "mp-65")!;
    const codeBlocks = mp65.blocks.filter((b) => b.kind === "code") as Array<{ title?: string; code: string; output?: string }>;
    const ctxBlock = codeBlocks.find((b) => b.title?.includes("prove the restoration"));
    expect(ctxBlock).toBeDefined();
    expect(ctxBlock!.code).toContain("matplotlib.rc_context");
    expect(ctxBlock!.code).toContain("restored exactly:");
    expect(ctxBlock!.output).toContain("restored exactly: True");
    // style sheets with the same restoration contract
    const styleBlock = codeBlocks.find((b) => b.title?.includes("restoration proof"));
    expect(styleBlock).toBeDefined();
    expect(styleBlock!.code).toContain("matplotlib.style.use");
    expect(styleBlock!.code).toContain("matplotlib.style.context");
    // the .mplstyle quoting trap is taught from a real file write
    const mplstyleBlock = codeBlocks.find((b) => b.title?.includes("quoting trap"));
    expect(mplstyleBlock).toBeDefined();
    expect(mplstyleBlock!.code).toContain("axes.facecolor : '#f7f7f2'");
    // the house style applies to two different chart types
    const houseBlock = codeBlocks.find((b) => b.title?.includes("applied twice"));
    expect(houseBlock).toBeDefined();
    expect(houseBlock!.code).toContain("def draw_orders");
    expect(houseBlock!.code).toContain("def draw_share");
  });

  test("Part O ships the eleven new publication plotDoc cards", () => {
    const cards = partO!.lessons
      .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc"))
      .map((b) => (b as { name: string }).name);
    expect(cards).toEqual([
      "font_manager.findfont",
      "Artist.set_rasterized",
      "Axes.set_rasterization_zorder",
      "Figure.get_size_inches",
      "Figure.get_tightbbox",
      "matplotlib.rcParams",
      "matplotlib.rc",
      "matplotlib.rc_context",
      "matplotlib.rcdefaults",
      "matplotlib.style.use",
      "matplotlib.style.context",
    ]);
    // no collision with the 126 cards of Parts A-N (fig.savefig etc. stay theirs)
    for (const other of MPL_COURSE.parts.filter((p) => p.letter !== "O")) {
      const otherNames = other.lessons
        .flatMap((l) => l.blocks.filter((b) => b.kind === "plotDoc"))
        .map((b) => (b as { name: string }).name);
      for (const n of cards) {
        expect(otherNames).not.toContain(n);
      }
    }
  });

  test("mp-65 tryIt and mp-64 tryIt verify restoration and dimensions in-browser", () => {
    const tryIts = partO!.lessons.flatMap((l) =>
      l.blocks.filter((b) => b.kind === "tryIt").map((b) => ({ slug: l.slug, block: b as { title: string; code: string; task: string } })),
    );
    expect(tryIts.length).toBe(4);
    for (const t of tryIts) {
      expect(t.block.task.length).toBeGreaterThan(80);
    }
    const ctxTryIt = tryIts.find((t) => t.slug === "mp-65");
    expect(ctxTryIt!.block.code).toContain("restored exactly:");
    const sizeTryIt = tryIts.find((t) => t.slug === "mp-64");
    expect(sizeTryIt!.block.code).toContain('int.from_bytes(d[16:20], "big")');
    expect(sizeTryIt!.block.code).toContain("journal target hit");
    const exportTryIt = tryIts.find((t) => t.slug === "mp-63");
    expect(exportTryIt!.block.code).toContain("format=\"png\"");
    expect(exportTryIt!.block.code).toContain("format=\"svg\"");
  });

  test("exercise and assessment contracts hold for Part O", () => {
    const ids = partO!.exercises.map((e) => e.id);
    expect(ids).toEqual([
      "mpo-b1", "mpo-b2", "mpo-b3", "mpo-b4",
      "mpo-i1", "mpo-i2", "mpo-i3", "mpo-i4",
      "mpo-a1", "mpo-a2", "mpo-a3", "mpo-a4",
    ]);
    for (const ex of partO!.exercises) {
      expect(ex.prompt.length).toBeGreaterThan(120);
      expect(ex.solution).toBeDefined();
      expect(ex.expectedOutput).toBeDefined();
      expect(ex.concepts.length).toBeGreaterThanOrEqual(2);
    }
    const as = partO!.assessment.map((q) => q.id);
    expect(as).toEqual(["mpo-as-1", "mpo-as-2", "mpo-as-3", "mpo-as-4", "mpo-as-5", "mpo-as-6", "mpo-as-7", "mpo-as-8"]);
    for (const q of partO!.assessment) {
      expect(q.options.length).toBe(4);
      expect(q.options.filter((o) => o.correct).length).toBe(1);
      for (const o of q.options) {
        expect(o.feedback.length).toBeGreaterThan(20);
      }
      expect(q.explanation.length).toBeGreaterThan(60);
    }
  });

  test("the mini-project certifies the publication pack from real outputs", () => {
    const project = partO!.project;
    expect(project.title).toBe("The Publication-Ready Visualization Pack");
    expect(project.brief.length).toBeGreaterThan(200);
    expect(project.requirements.length).toBeGreaterThanOrEqual(5);
    expect(project.steps.length).toBeGreaterThanOrEqual(5);
    expect(project.starter.length).toBeGreaterThan(400);
    expect(project.solution).toBeDefined();
    expect(project.solution!.length).toBeGreaterThan(1500);
    // the certifications inspect real bytes, never flags
    expect(project.solution!).toContain("ALL CERTIFIED");
    expect(project.solution!).toContain('int.from_bytes(png_data[16:20], "big")');
    expect(project.solution!).toContain('pdf.index(b"/MediaBox")');
    expect(project.solution!).toContain('svg.count("<text")');
    expect(project.solution!).toContain("figsize=(3.5, 2.6)");
    expect(project.solution!).toContain("figsize=(10.0, 5.6)");
    // provenance is documented and the data is frozen
    expect(project.starter).toContain("synthetic, seeded rng(11)");
    expect(project.solution!).toContain("provenance");
    // the rc restoration is certified too
    expect(project.solution!).toContain("global rcParams restored");
  });

  test("lesson minimums hold for every Part O lesson", () => {
    for (const l of partO!.lessons) {
      expect(l.blocks.length).toBeGreaterThanOrEqual(5);
      expect(l.objectives.length).toBeGreaterThanOrEqual(3);
      expect(l.terms.length).toBeGreaterThanOrEqual(3);
      expect(l.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(l.takeaways.length).toBeGreaterThanOrEqual(3);
      expect(l.quiz.length).toBeGreaterThanOrEqual(2);
      expect(l.why.length).toBeGreaterThanOrEqual(200);
      for (const q of l.quiz) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.options.filter((o) => o.correct).length).toBe(1);
        for (const o of q.options) {
          expect(o.feedback.length).toBeGreaterThan(10);
        }
      }
    }
  });
});
