"use client";

/**
 * bik/dashboards.tsx — three BI compositions on the Nova Retail sample
 * data, each with a deliberately DIFFERENT layout grammar:
 *
 *   · ExecutiveOverview — KPI band → asymmetric hero (8/4) → rail pair
 *   · ConversionDeepDive — tall funnel (5) beside a wide bridge (7),
 *     then a 6/6 pair and a full-width Sankey
 *   · SegmentExplorer — tall violin (7) + histogram (5), then scatter
 *     + bubble, matrix + stacked area, full-width map
 *
 * All three consume the SAME filter state (date range · categories ·
 * region · channel), so panels never disagree about the slice. Every
 * number is an aggregation of the seeded fact table — the sample-data
 * badge travels with each composition.
 */
import { useMemo } from "react";
import { TimeSeriesChart, AreaChart } from "@/components/graphkit/standard";
import { ScatterPlot, BubbleChart, Histogram } from "@/components/graphkit/dist";
import { Heatmap } from "@/components/graphkit/matrixviz";
import { SankeyDiagram } from "@/components/graphkit/flow";
import { NovaFilterBar, useNovaFilter } from "./filters";
import { KpiBand, KpiPanel } from "./kpi";
import { GroupedBarChart, HorizontalBarChart } from "./bars";
import { ViolinPlot } from "./violin";
import { WaterfallChart } from "./waterfall";
import { FunnelChart } from "./funnel";
import { Treemap } from "./treemap";
import { GeoBubbleMap } from "./geo";
import { AnalyticsTable } from "./table";
import {
  NOVA_CHANNELS,
  NOVA_CATEGORIES,
  type NovaCategory,
  filterNova,
  novaRows,
  dailySeries,
  bucketSeries,
  sumBy,
  totalsOf,
  comparePeriods,
  sparkOf,
  categoryLeaves,
  categoryRegionMatrix,
  weekdayWeekHeat,
  funnelOf,
  marginBridge,
  regionBubbles,
  orderValueSample,
  measureCorrelation,
} from "@/lib/bik/nova";
import { quantile, fmtMoney, fmtInt, fmtPct, fmtDeltaPct, deltaPct } from "@/lib/bik/stats";
import { seriesFor, useGkSurface } from "@/components/graphkit/frame";

type FilterCtl = ReturnType<typeof useNovaFilter>;

/** The filtered fact table for the current filter state. */
function useRows(f: FilterCtl) {
  return useMemo(
    () =>
      filterNova(novaRows(), {
        from: f.window.from,
        to: f.window.to,
        categories: f.state.categories,
        regions: f.state.region === "ALL" ? undefined : new Set([f.state.region]),
        channels: f.state.channel === "ALL" ? undefined : new Set([f.state.channel]),
      }),
    [f.window.from, f.window.to, f.state.categories, f.state.region, f.state.channel],
  );
}

/** Rolling percentile band over a daily series (honest, computed). */
function rollingBand(values: number[], window = 28, lo = 0.1, hi = 0.9): { low: number[]; high: number[] } {
  const low: number[] = [];
  const high: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const from = Math.max(0, i - window + 1);
    const slice = values.slice(from, i + 1).sort((a, b) => a - b);
    low.push(quantile(slice, lo));
    high.push(quantile(slice, hi));
  }
  return { low, high };
}

/* ═══════════════════════════════════════════════════════════════════════/** The bucket key a row falls into (matches bucketSeries keys). */
function bucketKeyOf(date: string, bucket: "week" | "month"): string {
  if (bucket === "month") return date.slice(0, 7);
  const d = new Date(`${date}T00:00:00Z`);
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

/** Aggregate one measure per (bucket × key-of-dim) in a single pass. */
function bucketByDim(
  rows: ReturnType<typeof novaRows>,
  bucket: "week" | "month",
  dim: "channel" | "category",
  keys: string[],
  measure: "revenue" | "orders" = "revenue",
): Map<string, number[]> {
  const keyIdx = new Map(keys.map((k, i) => [k, i]));
  const acc = new Map<string, number[]>();
  for (const k of keys) acc.set(k, []);
  const bucketKeys: string[] = [];
  const bucketIdx = new Map<string, number>();
  for (const r of rows) {
    const bk = bucketKeyOf(r.date, bucket);
    let bi = bucketIdx.get(bk);
    if (bi === undefined) {
      bi = bucketKeys.length;
      bucketKeys.push(bk);
      for (const k of keys) acc.get(k)!.push(0);
      bucketIdx.set(bk, bi);
    }
    const ki = keyIdx.get(String(r[dim]));
    if (ki === undefined) continue;
    acc.get(keys[ki])![bi] += r[measure];
  }
  return acc;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * 1 · EXECUTIVE OVERVIEW — headline KPIs, trend, mix, rhythm, detail table
 * ════════════════════════════════════════════════════════════════════════ */

export function ExecutiveOverview({ filter }: { filter: FilterCtl }) {
  const rows = useRows(filter);
  const days = filter.state.days;

  const cmp = useMemo(() => comparePeriods(rows, filter.window.to, days), [rows, filter.window.to, days]);
  const spark = useMemo(() => sparkOf(rows, filter.window.to, Math.min(days, 90)), [rows, filter.window.to, days]);
  const daily = useMemo(() => dailySeries(rows), [rows]);
  const band = useMemo(() => rollingBand(daily.map((p) => p.revenue)), [daily]);
  const heat = useMemo(() => weekdayWeekHeat(rows), [rows]);
  const catTotals = useMemo(() => sumBy(rows, "category"), [rows]);
  const t = useMemo(() => totalsOf(rows), [rows]);
  const heatMax = Math.max(1, ...heat.matrix.flat());

  const topCat = catTotals[0];
  const totalRevenue = catTotals.reduce((s, c) => s + c.value, 0);
  const half = Math.floor(daily.length / 2) || 1;
  const firstHalf = daily.slice(0, half).reduce((s, p) => s + p.revenue, 0);
  const secondHalf = daily.slice(half).reduce((s, p) => s + p.revenue, 0);
  const growth = deltaPct(secondHalf, firstHalf);

  return (
    <div className="space-y-6">
      <NovaFilterBar filter={filter} title="Executive filters" />

      {/* ------------------------------------------------------- KPI band -- */}
      <KpiBand>
        <KpiPanel
          label="Revenue"
          value={cmp.totals.revenue}
          format={(v) => fmtMoney(v)}
          delta={cmp.revenueDelta}
          deltaNote={`last ${days} days vs previous ${days}`}
          spark={spark}
          sparkLabel="daily revenue, sparkline"
          sample
        />
        <KpiPanel
          label="Orders"
          value={cmp.totals.orders}
          format={fmtInt}
          delta={cmp.ordersDelta}
          deltaNote={`last ${days} days vs previous ${days}`}
          spark={spark.map((_, i) => daily.slice(-spark.length)[i]?.orders ?? 0)}
          sparkLabel="daily orders, sparkline"
          sparkColor="var(--dv-viz-2)"
          sample
        />
        <KpiPanel
          label="Average order value"
          value={cmp.totals.aov}
          format={(v) => fmtMoney(v)}
          delta={cmp.aovDelta}
          deltaNote="revenue ÷ orders in window"
          sparkColor="var(--dv-viz-9)"
          sample
        />
        <KpiPanel
          label="Conversion"
          value={cmp.totals.conversion}
          format={(v) => fmtPct(v, 2)}
          delta={cmp.conversionDelta}
          deltaNote="orders ÷ sessions in window"
          sparkColor="var(--dv-viz-5)"
          sample
        />
      </KpiBand>

      {/* --------------------------------------------- hero + mix (8/4) ---- */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <TimeSeriesChart
            title="Revenue trend"
            subtitle={`Daily revenue over the ${days}-day window with a rolling 28-day p10–p90 band — seasonality and promo spikes stay visible.`}
            eyebrow="Executive"
            yLabel="daily revenue"
            unit="$"
            startDate={new Date(daily[0]?.date ?? filter.window.from)}
            values={daily.map((p) => p.revenue)}
            bandLow={band.low}
            bandHigh={band.high}
            bandLabel="p10–p90 (rolling 28d)"
          />
        </div>
        <div className="min-w-0 xl:col-span-4">
          <Treemap
            title="Category mix"
            subtitle="Tile area ∝ revenue share — squarified layout, rank-coloured."
            eyebrow="Executive"
            leaves={categoryLeaves(rows)}
            format={(v) => fmtMoney(v)}
            unitLabel="revenue"
            explanation={
              topCat
                ? `${topCat.key} leads the mix with ${fmtMoney(topCat.value)} (${fmtPct(topCat.value / (totalRevenue || 1))} of revenue in range). Click a tile to isolate it.`
                : undefined
            }
          />
        </div>
      </div>

      {/* -------------------------------------------- rhythm + detail (5/7) */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-5">
          <Heatmap
            title="Weekly rhythm"
            subtitle="Revenue by weekday × week — the weekend uplift is structural in this dataset."
            eyebrow="Executive"
            scale="sequential"
            domain={[0, heatMax]}
            matrix={heat.matrix}
            rowLabels={heat.dayLabels}
            colLabels={heat.weeks.map((wk) =>
              new Date(`${wk}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
            )}
            formatValue={(v) => (v > 0 ? fmtMoney(v) : "")}
          />
        </div>
        <div className="min-w-0 xl:col-span-7">
          <AnalyticsTable
            title="Category performance"
            subtitle="Revenue, orders and AOV per category with a contribution bar per row. Click headers to sort."
            eyebrow="Executive"
            sample
            rowKey="category"
            columns={[
              { key: "category", label: "Category" },
              { key: "revenue", label: "Revenue", bar: true },
              { key: "orders", label: "Orders" },
              { key: "aov", label: "AOV" },
              { key: "share", label: "Share", suffix: "%" },
            ]}
            rows={catTotals.map((c) => ({
              category: c.key,
              revenue: Math.round(c.value),
              orders: Math.round(sumBy(rows.filter((r) => r.category === c.key), "category", "orders")[0]?.value ?? 0),
              aov: c.value > 0 ? Math.round((c.value / Math.max(catOrderCount(rows, c.key), 1)) * 100) / 100 : 0,
              share: Math.round((c.value / (totalRevenue || 1)) * 1000) / 10,
            }))}
            totalsRow={{
              category: "All categories",
              revenue: Math.round(totalRevenue),
              orders: t.orders,
              aov: t.aov,
              share: 100,
            }}
          />
        </div>
      </div>
      {growth !== null && (
        <p className="rounded-xl bg-surface-inset px-4 py-3 text-[12.5px] leading-relaxed text-ink-2">
          <span className="font-semibold text-ink">Window growth:</span> revenue in the second half of the range was{" "}
          {fmtDeltaPct(growth)} versus the first half{topCat ? `; ${topCat.key} remains the largest category contributor` : ""}.
          All values are aggregations of the labelled sample dataset.
        </p>
      )}
    </div>
  );
}

function catOrderCount(rows: ReturnType<typeof novaRows>, cat: string): number {
  return rows.filter((r) => r.category === cat).reduce((s, r) => s + r.orders, 0);
}

/* ══════════════════════════════════════════════════════════════════════════
 * 2 · CONVERSION DEEP-DIVE — funnel, margin bridge, channels, flow
 * ════════════════════════════════════════════════════════════════════════ */

export function ConversionDeepDive({ filter }: { filter: FilterCtl }) {
  const rows = useRows(filter);
  const days = filter.state.days;

  const funnel = useMemo(() => funnelOf(rows), [rows]);
  const bridge = useMemo(() => marginBridge(rows), [rows]);
  const channelTotals = useMemo(() => sumBy(rows, "channel"), [rows]);
  const t = useMemo(() => totalsOf(rows), [rows]);

  const bucket = days > 180 ? "month" : "week";
  const bucketed = useMemo(() => bucketSeries(rows, bucket), [rows, bucket]);
  const sankey = useMemo(() => buildSankey(rows), [rows]);
  const chBuckets = useMemo(
    () => bucketByDim(rows, bucket, "channel", [...NOVA_CHANNELS]),
    [rows, bucket],
  );

  const equalShare = channelTotals.reduce((s, c) => s + c.value, 0) / Math.max(channelTotals.length, 1);
  const bestConversionChannel = [...NOVA_CHANNELS]
    .map((ch) => {
      const chRows = rows.filter((r) => r.channel === ch);
      const tt = totalsOf(chRows);
      return { ch, conv: tt.conversion, revenue: tt.revenue };
    })
    .sort((a, b) => b.conv - a.conv)[0];

  return (
    <div className="space-y-6">
      <NovaFilterBar filter={filter} title="Conversion filters" />

      {/* -------------------------------------------- tall + wide (5 / 7) -- */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-5">
          <FunnelChart
            title="The conversion funnel"
            subtitle="Sessions to purchases; purchases are the true order count, upstream stages derive from the simulation's conversion assumptions."
            eyebrow="Conversion"
            stages={funnel}
            format={fmtInt}
            resultLabel="session→purchase"
            rowHeight={58}
          />
        </div>
        <div className="min-w-0 xl:col-span-7">
          <WaterfallChart
            title="The margin bridge"
            subtitle="Revenue stepped down to operating profit — cost lines are the dataset's category-mix margin assumptions."
            eyebrow="Conversion"
            steps={bridge}
            format={fmtMoney}
            yLabel="USD"
            explanation="COGS follows the per-category gross-margin assumptions; fulfilment, marketing and operations are fixed revenue shares. The final level is computed, never asserted."
          />
        </div>
      </div>

      {/* --------------------------------------------------- pair (6 / 6) -- */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-6">
          <HorizontalBarChart
            title="Channel revenue"
            subtitle="Ranked channels with an equal-share benchmark rail — the honest reference for 'above/below average'."
            eyebrow="Conversion"
            items={channelTotals.map((c) => ({ key: c.key, value: c.value }))}
            format={fmtMoney}
            target={{ value: equalShare, label: "equal-share benchmark" }}
            readouts={[
              { label: "channels", value: String(channelTotals.length) },
              { label: "total", value: fmtMoney(t.revenue) },
              {
                label: "best converting",
                value: bestConversionChannel ? `${bestConversionChannel.ch} · ${fmtPct(bestConversionChannel.conv, 2)}` : "—",
              },
            ]}
          />
        </div>
        <div className="min-w-0 xl:col-span-6">
          <GroupedBarChart
            title={`Revenue by channel per ${bucket}`}
            subtitle={`Stacked ${bucket}ly revenue split by channel — the mix drifts as channels grow at different rates.`}
            eyebrow="Conversion"
            categories={bucketed.map((b) => b.label)}
            mode="stacked"
            series={NOVA_CHANNELS.map((ch) => ({
              label: ch,
              values: chBuckets.get(ch)!.map((v) => Math.round(v)),
            }))}
            yLabel="revenue"
            format={fmtMoney}
          />
        </div>
      </div>

      {/* ------------------------------------------------ full-width flow -- */}
      <SankeyDiagram
        title="Where the revenue flows"
        subtitle="Channel → category → region. Ribbon thickness ∝ revenue; every node balances by construction."
        eyebrow="Conversion"
        unit=" revenue"
        nodes={sankey.nodes}
        links={sankey.links}
      />
    </div>
  );
}

/** Top channels/categories/regions + an "Other" bucket per column. */
export function buildSankey(rows: ReturnType<typeof novaRows>) {
  const byChannel = sumBy(rows, "channel");
  const byCat = sumBy(rows, "category");
  const byRegion = sumBy(rows, "region");
  const total = byChannel.reduce((s, x) => s + x.value, 0);

  const topCats = byCat.slice(0, 3).map((x) => x.key);
  const topRegions = byRegion.slice(0, 3).map((x) => x.key);

  const catLabel = (c: string) => (topCats.includes(c) ? c : "Other categories");
  const regionLabel = (r: string) => (topRegions.includes(r) ? r : "Other regions");

  const nodes = [
    ...byChannel.map((c) => ({ id: c.key, label: c.key, col: 0 as const })),
    { id: "Other categories", label: "Other", col: 1 as const },
    ...topCats.map((c) => ({ id: c, label: c, col: 1 as const })),
    { id: "Other regions", label: "Other", col: 2 as const },
    ...topRegions.map((r) => ({ id: r, label: r, col: 2 as const })),
  ];
  const nodeIds = new Set(nodes.map((n) => n.id));

  const links: Array<{ from: string; to: string; value: number }> = [];
  const chCat = new Map<string, number>();
  const catReg = new Map<string, number>();
  for (const r of rows) {
    const cl = catLabel(r.category);
    const rl = regionLabel(r.region);
    chCat.set(`${r.channel}|${cl}`, (chCat.get(`${r.channel}|${cl}`) ?? 0) + r.revenue);
    catReg.set(`${cl}|${rl}`, (catReg.get(`${cl}|${rl}`) ?? 0) + r.revenue);
  }
  for (const [k, v] of chCat) links.push({ from: k.split("|")[0], to: k.split("|")[1], value: Math.round(v) });
  for (const [k, v] of catReg) links.push({ from: k.split("|")[0], to: k.split("|")[1], value: Math.round(v) });
  // drop dangling links (should not happen, but guard honestly)
  const clean = links.filter((l) => nodeIds.has(l.from) && nodeIds.has(l.to));
  void total;
  return { nodes, links: clean };
}

/* ══════════════════════════════════════════════════════════════════════════
 * 3 · SEGMENT EXPLORER — distributions, relationships, geography
 * ════════════════════════════════════════════════════════════════════════ */

export function SegmentExplorer({ filter }: { filter: FilterCtl }) {
  const rows = useRows(filter);
  const days = filter.state.days;
  const ramp = seriesFor(useGkSurface());

  const cats = useMemo<NovaCategory[]>(() => {
    const selected = [...filter.state.categories];
    return selected.length ? selected : [...NOVA_CATEGORIES];
  }, [filter.state.categories]);

  const sample = useMemo(() => orderValueSample(480), []);
  const sampleByCat = useMemo(() => {
    const by = new Map<string, number[]>();
    for (const s of sample) {
      if (!cats.includes(s.category)) continue;
      const arr = by.get(s.category) ?? [];
      arr.push(s.value);
      by.set(s.category, arr);
    }
    return [...by.entries()].map(([label, values], i) => ({
      label,
      values,
      color: ramp[NOVA_CATEGORIES.indexOf(label as NovaCategory) % ramp.length],
    }));
  }, [sample, cats, ramp]);

  const regionDaily = useMemo(() => {
    // per-region daily (sessions, orders) for the scatter
    const by = new Map<string, Array<{ x: number; y: number }>>();
    const perDay = new Map<string, Map<string, { s: number; o: number }>>();
    for (const r of rows) {
      let day = perDay.get(r.date);
      if (!day) {
        day = new Map();
        perDay.set(r.date, day);
      }
      let e = day.get(r.region);
      if (!e) {
        e = { s: 0, o: 0 };
        day.set(r.region, e);
      }
      e.s += r.sessions;
      e.o += r.orders;
    }
    for (const [, regions] of perDay) {
      for (const [region, e] of regions) {
        const arr = by.get(region) ?? [];
        arr.push({ x: e.s, y: e.o });
        by.set(region, arr);
      }
    }
    return [...by.entries()].map(([label, points], i) => ({
      name: label,
      points,
      color: ramp[(i + 2) % ramp.length],
    }));
  }, [rows, ramp]);

  const corrData = useMemo(() => measureCorrelation(rows), [rows]);
  const bucket = days > 180 ? "month" : "week";
  const bucketed = useMemo(() => bucketSeries(rows, bucket), [rows, bucket]);
  const areaLayers = useMemo(() => {
    const areaCats = NOVA_CATEGORIES.filter((c) => cats.includes(c));
    const acc = bucketByDim(rows, bucket, "category", areaCats);
    return areaCats.map((c, i) => ({
      name: c,
      color: ramp[i % ramp.length],
      points: (acc.get(c) ?? []).map((y, x) => ({ x, y: Math.round(y) })),
    }));
  }, [rows, bucket, cats, ramp]);

  const geoPoints = useMemo(
    () =>
      regionBubbles(rows).map((b) => ({
        label: b.region.label,
        sub: `${b.region.city}, ${b.region.country}`,
        lat: b.region.lat,
        lon: b.region.lon,
        value: b.revenue,
      })),
    [rows],
  );

  const bubbles = useMemo(
    () =>
      regionBubbles(rows).map((b, i) => ({
        label: b.region.label,
        x: b.orders,
        y: b.orders > 0 ? b.revenue / b.orders : 0, // AOV
        size: b.revenue,
        sub: `${b.region.city} · conversion ${fmtPct(b.orders / Math.max(1, rows.filter((r) => r.region === b.region.id).reduce((s, r) => s + r.sessions, 0)), 2)}`,
        color: ramp[(i + 1) % ramp.length],
      })),
    [rows, ramp],
  );

  const matrix = useMemo(() => categoryRegionMatrix(rows), [rows]);
  const matrixMax = Math.max(1, ...matrix.matrix.flat());

  return (
    <div className="space-y-6">
      <NovaFilterBar filter={filter} title="Segment filters" />

      {/* ---------------------------------------------- violin + hist (7/5) */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <ViolinPlot
            title="Order-value distributions by category"
            subtitle="A simulated sample of 480 individual orders (seeded lognormal spread around each category's AOV) — labelled sample data, unlike the row-level aggregates elsewhere."
            eyebrow="Segments"
            groups={sampleByCat}
            yLabel="order value ($)"
            format={(v) => fmtMoney(v)}
            aspect={1.45}
            explanation="Wider where orders cluster, taller where they pile up: Electronics' long right tail is the AOV anchor plus the spread, Books stays tight and low."
          />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <Histogram
            title="All order values"
            subtitle="The pooled sample — drag the bin slider to see how binning changes the story."
            eyebrow="Segments"
            xLabel="order value ($)"
            values={sample.filter((s) => cats.includes(s.category)).map((s) => s.value)}
            formatValue={(v) => fmtMoney(v)}
          />
        </div>
      </div>

      {/* ---------------------------------------------- scatter + bubble -- */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-6">
          <ScatterPlot
            title="Traffic vs orders by region"
            subtitle="Each point is one region on one day: sessions (x) against orders (y), with per-region least-squares fits and live Pearson r."
            eyebrow="Segments"
            xLabel="sessions / day"
            yLabel="orders / day"
            groups={regionDaily}
          />
        </div>
        <div className="min-w-0 xl:col-span-6">
          <BubbleChart
            title="Region economics"
            subtitle="Orders (x, log) against average order value (y), bubble area ∝ revenue — the efficiency map of the market."
            eyebrow="Segments"
            xLabel="orders"
            yLabel="AOV ($)"
            sizeLabel="revenue"
            logX
            data={bubbles}
          />
        </div>
      </div>

      {/* ------------------------------------------- matrix + stacked area - */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-5">
          <Heatmap
            title="Category × region revenue"
            subtitle="Sequential scale over the cross-tab — where each category actually sells."
            eyebrow="Segments"
            scale="sequential"
            domain={[0, matrixMax]}
            matrix={matrix.matrix}
            rowLabels={matrix.rows}
            colLabels={matrix.cols}
            formatValue={(v) => (v > 0 ? fmtMoney(v) : "")}
          />
        </div>
        <div className="min-w-0 xl:col-span-7">
          <AreaChart
            title={`Stacked ${bucket}ly revenue by category`}
            subtitle={`Layers sum to the ${bucket} total; click legend entries to isolate layers.`}
            eyebrow="Segments"
            xLabel={bucket}
            yLabel="revenue"
            layers={areaLayers}
          />
        </div>
      </div>

      {/* -------------------------------------------------- corr + map ---- */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-5">
          <Heatmap
            title="Measure correlations"
            subtitle="Pearson r between daily per-market measures — genuinely computed from the fact table, including the imperfect pairs."
            eyebrow="Segments"
            scale="diverging"
            domain={[-1, 1]}
            matrix={corrData.matrix}
            rowLabels={corrData.labels}
            colLabels={corrData.labels}
            formatValue={(v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`}
          />
        </div>
        <div className="min-w-0 xl:col-span-7">
          <GeoBubbleMap
            title="Revenue by market"
            subtitle="Equirectangular bubble map over a stylized basemap — the six market cities are at their true coordinates."
            eyebrow="Segments"
            points={geoPoints}
            format={fmtMoney}
            unitLabel="USD"
            markerLabel="revenue"
          />
        </div>
      </div>
    </div>
  );
}
