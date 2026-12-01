/**
 * mpl-viz.test.ts — unit tests for the Matplotlib course's interactive
 * visualization math (src/components/mpl/PlotViz.tsx) and the real
 * extracted colormap data (src/lib/mplcourse/colormaps.generated.ts).
 *
 * Everything PlotViz renders is deterministic client-side math; these
 * tests pin it so the interactive explorers can never silently drift.
 */
import { describe, expect, test } from "bun:test";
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
import {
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
  type BoxplotDataset,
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
    expect(MPL_COURSE.parts.map((p) => p.letter)).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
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
    expect(countMplExercises(MPL_COURSE)).toBe(84); // 12 per part
    expect(countMplAssessmentQuestions(MPL_COURSE)).toBe(56); // 8 per part
    expect(countPlotDocs(MPL_COURSE)).toBeGreaterThanOrEqual(8);
    expect(countPlotDemos(MPL_COURSE)).toBeGreaterThanOrEqual(6);
    expect(countPlotViz(MPL_COURSE)).toBeGreaterThanOrEqual(4);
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
