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
    expect(MPL_COURSE.parts.map((p) => p.letter)).toEqual(["A", "B", "C"]);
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
    expect(countMplExercises(MPL_COURSE)).toBe(36); // 12 per part
    expect(countMplAssessmentQuestions(MPL_COURSE)).toBe(24); // 8 per part
    expect(countPlotDocs(MPL_COURSE)).toBeGreaterThanOrEqual(8);
    expect(countPlotDemos(MPL_COURSE)).toBeGreaterThanOrEqual(6);
    expect(countPlotViz(MPL_COURSE)).toBeGreaterThanOrEqual(4);
  });
});
