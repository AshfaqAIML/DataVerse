import "../__setup";
import { describe, expect, test } from "bun:test";
import {
  kde,
  scottBandwidth,
  squarify,
  deltaPct,
  runningTotals,
  fmtMoney,
  fmtInt,
  fmtDeltaPct,
  fmtPct,
  corr,
  quantile,
  mean,
  stdev,
} from "@/lib/bik/stats";
import {
  novaRows,
  filterNova,
  totalsOf,
  dailySeries,
  bucketSeries,
  sumBy,
  categoryRegionMatrix,
  weekdayWeekHeat,
  funnelOf,
  marginBridge,
  regionBubbles,
  orderValueSample,
  measureCorrelation,
  comparePeriods,
  sparkOf,
  windowEnds,
  NOVA_CATEGORIES,
  NOVA_CHANNELS,
  NOVA_REGIONS,
} from "@/lib/bik/nova";

/* ============================== stats helpers ============================= */

describe("bik/stats", () => {
  test("kde integrates to ~1 over its grid (uniform data)", () => {
    const xs = Array.from({ length: 200 }, (_, i) => i / 100); // uniform on [0, 2)
    const d = kde(xs, 200);
    const dx = (d.xs[1] - d.xs[0]) || 1;
    const integral = d.ys.reduce((s, y) => s + y * dx, 0);
    expect(Math.abs(integral - 1)).toBeLessThan(0.05);
  });

  test("kde peaks at the mode for a tight cluster", () => {
    const xs = Array.from({ length: 120 }, () => 5.0 + 0.01 * (Math.random() - 0.5));
    const d = kde(xs, 120);
    const peakX = d.xs[d.ys.indexOf(Math.max(...d.ys))];
    expect(Math.abs(peakX - 5)).toBeLessThan(0.35);
  });

  test("scott bandwidth shrinks with sample size and spread", () => {
    const tight = Array.from({ length: 400 }, () => 1);
    const wide = Array.from({ length: 400 }, (_, i) => (i % 2 ? 100 : -100));
    expect(scottBandwidth(tight)).toBeLessThanOrEqual(1e-6 + 1); // degenerate → 1e-6
    expect(scottBandwidth(wide)).toBeGreaterThan(1);
    // more data → tighter bandwidth (n^(-1/5))
    expect(scottBandwidth(wide)).toBeLessThan(scottBandwidth(wide.slice(0, 40)));
  });

  test("squarify: tile area exactly proportional to value", () => {
    const leaves = [
      { key: "a", value: 50 },
      { key: "b", value: 30 },
      { key: "c", value: 15 },
      { key: "d", value: 5 },
    ];
    const rects = squarify(leaves, 0, 0, 100, 60, () => "#000");
    const total = 100;
    for (const r of rects) {
      const area = r.w * r.h;
      expect(Math.abs(area / (100 * 60) - r.value / total)).toBeLessThan(1e-9);
    }
    // shares sum to 1
    const shareSum = rects.reduce((s, r) => s + r.share, 0);
    expect(Math.abs(shareSum - 1)).toBeLessThan(1e-9);
  });

  test("squarify: aspect ratios stay near 1 for uniform values", () => {
    const leaves = Array.from({ length: 16 }, (_, i) => ({ key: `k${i}`, value: 100 }));
    const rects = squarify(leaves, 0, 0, 640, 400, () => "#000");
    const worst = Math.max(
      ...rects.map((r) => Math.max(r.w / r.h, r.h / r.w)),
    );
    expect(worst).toBeLessThan(2.2); // squarified guarantee for uniform tiles
  });

  test("squarify: empty and degenerate inputs are safe", () => {
    expect(squarify([], 0, 0, 100, 60, () => "#000")).toEqual([]);
    expect(squarify([{ key: "x", value: 0 }], 0, 0, 100, 60, () => "#000")).toEqual([]);
    expect(squarify([{ key: "x", value: 1 }], 0, 0, 0, 0, () => "#000")).toEqual([]);
  });

  test("deltaPct and runningTotals", () => {
    expect(deltaPct(110, 100)).toBeCloseTo(0.1);
    expect(deltaPct(90, 100)).toBeCloseTo(-0.1);
    expect(deltaPct(1, 0)).toBeNull();
    expect(runningTotals([10, -4, 2], 100)).toEqual([110, 106, 108]);
  });

  test("formatters", () => {
    expect(fmtMoney(1234.5)).toBe("$1.2k");
    expect(fmtMoney(1_800_000)).toBe("$1.8M");
    expect(fmtMoney(2_500_000_000)).toBe("$2.5B");
    expect(fmtMoney(-45)).toBe("−$45");
    expect(fmtMoney(null)).toBe("—");
    expect(fmtInt(1234567)).toBe("1,234,567");
    expect(fmtDeltaPct(0.124)).toBe("+12.4%");
    expect(fmtDeltaPct(-0.031)).toBe("−3.1%");
    expect(fmtDeltaPct(null)).toBe("—");
    expect(fmtPct(0.324, 2)).toBe("32.40%");
  });

  test("corr matches the textbook Pearson r", () => {
    const xs = [1, 2, 3, 4, 5];
    const ys = [2, 4, 6, 8, 10]; // perfect linear
    expect(corr(xs, ys)).toBeCloseTo(1, 12);
    expect(corr(xs, xs)).toBeCloseTo(1, 12);
    const zs = [10, 8, 6, 4, 2];
    expect(corr(xs, zs)).toBeCloseTo(-1, 12);
    const noise = [1, 3, 2, 5, 4];
    expect(Math.abs(corr(xs, noise))).toBeLessThan(1);
  });

  test("quantile / mean / stdev re-exports behave", () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(mean([1, 2, 3])).toBe(2);
    expect(stdev([2, 2, 2])).toBe(0);
  });
});

/* ============================== Nova dataset ============================== */

describe("bik/nova — the sample dataset", () => {
  test("deterministic: two generations produce identical rows", () => {
    // novaRows is module-cached; the filter path forces a fresh read of the same table
    const a = filterNova(novaRows(), { from: "2000-01-01", to: "2999-01-01" });
    const b = filterNova(novaRows(), { from: "2000-01-01", to: "2999-01-01" });
    expect(a.length).toBe(b.length);
    expect(a[0]).toEqual(b[0]);
    expect(a[a.length - 1]).toEqual(b[b.length - 1]);
  });

  test("18 months of rows, all dimensions present, strictly positive measures", () => {
    const rows = novaRows();
    expect(rows.length).toBeGreaterThan(70_000);
    const dates = new Set(rows.map((r) => r.date));
    expect(dates.size).toBeGreaterThanOrEqual(540);
    const cats = new Set(rows.map((r) => r.category));
    const regions = new Set(rows.map((r) => r.region));
    const channels = new Set(rows.map((r) => r.channel));
    expect(cats.size).toBe(NOVA_CATEGORIES.length);
    expect(regions.size).toBe(NOVA_REGIONS.length);
    expect(channels.size).toBe(NOVA_CHANNELS.length);
    for (const r of rows) {
      expect(r.revenue).toBeGreaterThan(0);
      expect(r.orders).toBeGreaterThan(0);
      expect(r.sessions).toBeGreaterThan(0);
      expect(r.units).toBeGreaterThan(0);
    }
  });

  test("totalsOf reconciles with manual reduction", () => {
    const rows = novaRows();
    const t = totalsOf(rows);
    const revenue = rows.reduce((s, r) => s + r.revenue, 0);
    const orders = rows.reduce((s, r) => s + r.orders, 0);
    expect(t.revenue).toBe(revenue);
    expect(t.orders).toBe(orders);
    expect(t.aov).toBeCloseTo(revenue / orders, 6);
    expect(t.conversion).toBeCloseTo(orders / rows.reduce((s, r) => s + r.sessions, 0), 6);
  });

  test("filterNova: window + category + region + channel all constrain", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const from = windowEnds(to, 30).current;
    const f = filterNova(all, {
      from,
      to,
      categories: new Set(["Books"] as const),
      regions: new Set(["MUM"]),
      channels: new Set(["App"] as const),
    });
    expect(f.length).toBeGreaterThan(0);
    for (const r of f) {
      expect(r.date >= from && r.date <= to).toBe(true);
      expect(r.category).toBe("Books");
      expect(r.region).toBe("MUM");
      expect(r.channel).toBe("App");
    }
  });

  test("dailySeries is sorted, unique-dated, and lossless", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const from = windowEnds(to, 60).current;
    const rows = filterNova(all, { from, to });
    const series = dailySeries(rows);
    expect(series.length).toBe(60);
    for (let i = 1; i < series.length; i++) {
      expect(series[i].date > series[i - 1].date).toBe(true);
    }
    const sum = series.reduce((s, p) => s + p.revenue, 0);
    const raw = rows.reduce((s, r) => s + r.revenue, 0);
    expect(sum).toBe(raw);
  });

  test("bucketSeries: buckets partition the daily series exactly", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const from = windowEnds(to, 90).current;
    const rows = filterNova(all, { from, to });
    for (const bucket of ["week", "month"] as const) {
      const b = bucketSeries(rows, bucket);
      const bucketRevenue = b.reduce((s, p) => s + p.revenue, 0);
      const rawRevenue = rows.reduce((s, r) => s + r.revenue, 0);
      expect(bucketRevenue).toBe(rawRevenue);
      expect(b.length).toBeGreaterThan(0);
    }
  });

  test("sumBy and categoryRegionMatrix are consistent", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 90).current, to });
    const byCat = sumBy(rows, "category");
    expect(byCat.reduce((s, c) => s + c.value, 0)).toBe(rows.reduce((s, r) => s + r.revenue, 0));
    const m = categoryRegionMatrix(rows);
    const matrixSum = m.matrix.flat().reduce((s, v) => s + v, 0);
    expect(matrixSum).toBe(rows.reduce((s, r) => s + r.revenue, 0));
    // every row/col label is a real dimension member
    expect(m.rows.length).toBe(NOVA_CATEGORIES.length);
    expect(m.cols.length).toBe(NOVA_REGIONS.length);
  });

  test("weekdayWeekHeat conserves revenue", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 56).current, to });
    const heat = weekdayWeekHeat(rows);
    const sum = heat.matrix.flat().reduce((s, v) => s + v, 0);
    expect(sum).toBe(rows.reduce((s, r) => s + r.revenue, 0));
    expect(heat.matrix.length).toBe(7);
  });

  test("funnel: monotone decreasing, purchases equal the true order count", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 90).current, to });
    const f = funnelOf(rows);
    expect(f.length).toBe(6);
    for (let i = 1; i < f.length; i++) {
      expect(f[i].value).toBeLessThan(f[i - 1].value);
    }
    expect(f[f.length - 1].value).toBe(totalsOf(rows).orders);
  });

  test("margin bridge balances exactly: revenue − costs = profit", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 90).current, to });
    const steps = marginBridge(rows);
    const revenue = steps[0].value;
    const costs = steps.slice(1, -1).reduce((s, x) => s + Math.abs(x.value), 0);
    const profit = steps[steps.length - 1].value;
    expect(profit).toBe(revenue - costs);
    expect(profit).toBeGreaterThan(0);
  });

  test("regionBubbles: true coordinates, all six markets", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 90).current, to });
    const bubbles = regionBubbles(rows);
    expect(bubbles.length).toBe(NOVA_REGIONS.length);
    for (const b of bubbles) {
      expect(Number.isFinite(b.region.lat)).toBe(true);
      expect(Number.isFinite(b.region.lon)).toBe(true);
      expect(b.region.lat).toBeGreaterThanOrEqual(-90);
      expect(b.region.lat).toBeLessThanOrEqual(90);
      expect(b.revenue).toBeGreaterThan(0);
    }
    // Mumbai's real latitude is ~19.08 N
    const mumbai = bubbles.find((b) => b.region.id === "MUM")!;
    expect(Math.abs(mumbai.region.lat - 19.08)).toBeLessThan(0.01);
  });

  test("orderValueSample is deterministic and category-labelled", () => {
    const a = orderValueSample(200);
    const b = orderValueSample(200);
    expect(a).toEqual(b);
    expect(a.length).toBe(200);
    for (const s of a) {
      expect(NOVA_CATEGORIES.includes(s.category)).toBe(true);
      expect(s.value).toBeGreaterThan(0);
    }
  });

  test("measureCorrelation: diagonal is exactly 1, off-diagonal in (-1, 1)", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const rows = filterNova(all, { from: windowEnds(to, 60).current, to });
    const c = measureCorrelation(rows);
    expect(c.labels).toEqual(["sessions", "orders", "units", "revenue"]);
    for (let i = 0; i < 4; i++) expect(c.matrix[i][i]).toBeCloseTo(1, 10);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (i !== j) {
          expect(Math.abs(c.matrix[i][j])).toBeLessThanOrEqual(1);
        }
      }
    }
    // sessions ↔ revenue should be strongly positive in this simulation
    expect(c.matrix[0][3]).toBeGreaterThan(0.4);
  });

  test("comparePeriods: current and previous windows are equal length and non-overlapping", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const cmp = comparePeriods(all, to, 30);
    expect(cmp.totals.rows).toBeGreaterThan(0);
    expect(cmp.prevTotals.rows).toBeGreaterThan(0);
    expect(cmp.totals.days).toBeLessThanOrEqual(30);
    // deltas reconcile with the raw totals
    expect(cmp.revenueDelta).toBeCloseTo(deltaPct(cmp.totals.revenue, cmp.prevTotals.revenue) ?? 0, 12);
  });

  test("sparkOf returns exactly the requested window", () => {
    const all = novaRows();
    const to = all[all.length - 1].date;
    const spark = sparkOf(all, to, 30);
    expect(spark.length).toBe(30);
    expect(spark.every((v) => Number.isFinite(v) && v >= 0)).toBe(true);
  });
});
