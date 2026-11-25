"use client";

/**
 * bik/registry.tsx — the BI component catalogue: every chart type an
 * analytics product needs, live-wired to the Nova Retail sample data
 * (or the platform's own facts where noted). Mirrors GraphKit's gallery
 * pattern: each entry carries metadata plus a `render` closure, so the
 * Analytics Studio is a live catalogue of working components, not a
 * list of descriptions.
 *
 * The nineteen requested BI visualization types map to entries below;
 * foundation types (line/area/scatter/…) reuse the GraphKit components
 * so the two design systems stay one family, never two.
 */
import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import { LineChart, AreaChart, TimeSeriesChart } from "@/components/graphkit/standard";
import { ScatterPlot, BubbleChart, Histogram, BoxPlot } from "@/components/graphkit/dist";
import { Heatmap } from "@/components/graphkit/matrixviz";
import { SankeyDiagram } from "@/components/graphkit/flow";
import { KpiBand, KpiPanel } from "./kpi";
import { GroupedBarChart, HorizontalBarChart } from "./bars";
import { ViolinPlot } from "./violin";
import { WaterfallChart } from "./waterfall";
import { FunnelChart } from "./funnel";
import { Treemap } from "./treemap";
import { GeoBubbleMap } from "./geo";
import { AnalyticsTable } from "./table";
import { buildSankey } from "./dashboards";
import {
  novaRows,
  filterNova,
  dailySeries,
  bucketSeries,
  sumBy,
  totalsOf,
  comparePeriods,
  sparkOf,
  categoryLeaves,
  weekdayWeekHeat,
  funnelOf,
  marginBridge,
  regionBubbles,
  orderValueSample,
  measureCorrelation,
  categoryRegionMatrix,
  NOVA_CATEGORIES,
  NOVA_REGIONS,
} from "@/lib/bik/nova";
import { fmtMoney, fmtInt, fmtPct, quantile } from "@/lib/bik/stats";
import { seriesFor } from "@/components/graphkit/frame";

export type BikGroup =
  | "headline"
  | "trend"
  | "comparison"
  | "distribution"
  | "relationship"
  | "composition"
  | "conversion"
  | "geography";

export interface BikEntry {
  id: string;
  group: BikGroup;
  title: string;
  blurb: string;
  tags: string[];
  wide?: boolean;
  component: ComponentType<Record<string, unknown>>;
  render: () => ReactNode;
}

export const BIK_GROUPS: Array<{ id: BikGroup; label: string; blurb: string; hue: string }> = [
  { id: "headline", label: "Headline instruments", blurb: "KPI panels — the numbers leadership reads first", hue: "var(--dv-viz-1)" },
  { id: "trend", label: "Trend & time", blurb: "How metrics move — lines, series and areas over time", hue: "var(--dv-viz-2)" },
  { id: "comparison", label: "Comparison", blurb: "Bar families for ranking categories against each other", hue: "var(--dv-viz-7)" },
  { id: "distribution", label: "Distribution", blurb: "Histograms, boxes and violins — shape, spread, outliers", hue: "var(--dv-viz-9)" },
  { id: "relationship", label: "Relationship", blurb: "Scatter, bubble and correlation — what moves together", hue: "var(--dv-viz-5)" },
  { id: "composition", label: "Composition", blurb: "Treemaps and stacked areas — parts of the whole", hue: "var(--dv-viz-12)" },
  { id: "conversion", label: "Conversion & flow", blurb: "Funnels, waterfalls and Sankey ribbons", hue: "var(--dv-viz-11)" },
  { id: "geography", label: "Geography", blurb: "Where the business happens — projected onto the world", hue: "var(--dv-viz-4)" },
];

// ---------------------------------------------------------------------------
// A fixed demo window (the last 90 days of the dataset) so the gallery
// renders a stable, representative slice.
// ---------------------------------------------------------------------------

let demo90: { all: ReturnType<typeof novaRows>; to: string; from: string; rows: ReturnType<typeof novaRows> } | null = null;

function last90() {
  if (demo90) return demo90;
  const all = novaRows();
  const to = all[all.length - 1].date;
  const from = new Date(`${to}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - 89);
  const iso = from.toISOString().slice(0, 10);
  demo90 = { all, to, from: iso, rows: all.filter((r) => r.date >= iso) };
  return demo90;
}

export const BIK_REGISTRY: BikEntry[] = [
  // ------------------------------------------------------- headline instruments
  {
    id: "kpi",
    group: "headline",
    title: "KpiPanel / KpiBand",
    blurb: "Animated count-up numerals, period deltas, sparklines and target rails — with honest empty/loading states.",
    tags: ["KPI", "delta", "sparkline", "target", "sample data"],
    wide: true,
    component: KpiPanel as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { all, to, rows } = last90();
      const cmp = comparePeriods(all, to, 90);
      const spark = sparkOf(all, to, 90);
      const daily = dailySeries(rows);
      return (
        <KpiBand>
          <KpiPanel label="Revenue · 90d" value={cmp.totals.revenue} format={(v) => fmtMoney(v)} delta={cmp.revenueDelta} deltaNote="vs previous 90 days" spark={spark} sample />
          <KpiPanel label="Orders · 90d" value={cmp.totals.orders} format={fmtInt} delta={cmp.ordersDelta} spark={daily.map((d) => d.orders)} sparkColor="var(--dv-viz-2)" sample />
          <KpiPanel label="AOV" value={cmp.totals.aov} format={(v) => fmtMoney(v)} delta={cmp.aovDelta} sparkColor="var(--dv-viz-9)" sample />
          <KpiPanel label="Conversion" value={cmp.totals.conversion} format={(v) => fmtPct(v, 2)} delta={cmp.conversionDelta} sparkColor="var(--dv-viz-5)" sample />
        </KpiBand>
      );
    },
  },
  // ------------------------------------------------------------------- trend
  {
    id: "timeseries",
    group: "trend",
    title: "TimeSeriesChart",
    blurb: "Daily values with rolling percentile band, wheel zoom and date-aware tooltips — the BI hero chart.",
    tags: ["time", "band", "zoom", "tooltip", "sample data"],
    wide: true,
    component: TimeSeriesChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows, from } = last90();
      const daily = dailySeries(rows);
      const low: number[] = [];
      const high: number[] = [];
      const vals = daily.map((d) => d.revenue);
      for (let i = 0; i < vals.length; i++) {
        const win = vals.slice(Math.max(0, i - 27), i + 1).sort((a, b) => a - b);
        low.push(quantile(win, 0.1));
        high.push(quantile(win, 0.9));
      }
      return (
        <TimeSeriesChart
          title="Daily revenue — 90 days"
          subtitle="Nova Retail sample data with a rolling 28-day p10–p90 band."
          eyebrow="Trend"
          yLabel="daily revenue"
          unit="$"
          startDate={new Date(from)}
          values={vals}
          bandLow={low}
          bandHigh={high}
          bandLabel="p10–p90 (rolling 28d)"
        />
      );
    },
  },
  {
    id: "multiseries",
    group: "trend",
    title: "LineChart",
    blurb: "Multi-series trends with legend selection, snap-to-x tooltips, zoom and annotations — three channels here.",
    tags: ["multi-series", "legend", "zoom", "sample data"],
    component: LineChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const weeks = bucketSeries(rows, "week");
      return (
        <LineChart
          title="Channel revenue per week"
          subtitle="Three channels, one trend each — Nova sample data aggregated weekly."
          eyebrow="Trend"
          xLabel="week #"
          yLabel="revenue"
          series={["Web", "App", "Store"].map((ch) => ({
            name: ch,
            points: weeks.map((w, i) => ({
              x: i,
              y: rows.filter((r) => r.channel === ch && r.date >= w.key && r.date <= addDaysISO(w.key, 6)).reduce((s, r) => s + r.revenue, 0),
            })),
          }))}
          readouts={[
            { label: "Web total", value: fmtMoney(sumBy(rows.filter((r) => r.channel === "Web"), "channel")[0]?.value ?? 0) },
            { label: "App total", value: fmtMoney(sumBy(rows.filter((r) => r.channel === "App"), "channel")[0]?.value ?? 0) },
          ]}
        />
      );
    },
  },
  {
    id: "area",
    group: "trend",
    title: "AreaChart (unstacked)",
    blurb: "Overlapping areas with gradient fills for two metrics on a shared axis — the softer trend view.",
    tags: ["area", "overlapping", "legend", "sample data"],
    component: AreaChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const weeks = bucketSeries(rows, "week");
      return (
        <AreaChart
          title="Revenue vs orders"
          subtitle="Two measures, overlapping areas, weekly buckets — Nova sample data."
          eyebrow="Trend"
          xLabel="week #"
          yLabel="revenue / orders ×1000"
          stacked={false}
          layers={[
            {
              name: "revenue",
              points: weeks.map((w, i) => ({ x: i, y: w.revenue / 1000 })),
            },
            {
              name: "orders ×1000",
              points: weeks.map((w, i) => ({ x: i, y: w.orders })),
            },
          ]}
        />
      );
    },
  },
  {
    id: "stacked-area",
    group: "trend",
    title: "AreaChart (stacked)",
    blurb: "Layers that sum to the weekly total; legend entries peel a layer off without breaking the sum.",
    tags: ["stacked", "composition", "legend", "sample data"],
    component: AreaChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const weeks = bucketSeries(rows, "week");
      return (
        <AreaChart
          title="Weekly revenue by category"
          subtitle="Six stacked layers, weekly — Nova sample data."
          eyebrow="Trend"
          xLabel="week #"
          yLabel="revenue"
          layers={NOVA_CATEGORIES.map((c) => ({
            name: c,
            points: weeks.map((w, i) => ({
              x: i,
              y: rows.filter((r) => r.category === c && r.date >= w.key && r.date <= addDaysISO(w.key, 6)).reduce((s, r) => s + r.revenue, 0),
            })),
          }))}
        />
      );
    },
  },
  // --------------------------------------------------------------- comparison
  {
    id: "grouped-bar",
    group: "comparison",
    title: "GroupedBarChart",
    blurb: "Side-by-side (or stacked) bars per category — legend selection, hover breakdowns, click-to-drill.",
    tags: ["grouped", "stacked", "legend", "tooltip", "sample data"],
    component: GroupedBarChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const byRegion = NOVA_REGIONS.map((r) => ({
        region: r.id,
        Electronics: Math.round(sumBy(rows.filter((x) => x.region === r.id && x.category === "Electronics"), "category")[0]?.value ?? 0),
        Books: Math.round(sumBy(rows.filter((x) => x.region === r.id && x.category === "Books"), "category")[0]?.value ?? 0),
        Beauty: Math.round(sumBy(rows.filter((x) => x.region === r.id && x.category === "Beauty"), "category")[0]?.value ?? 0),
      }));
      return (
        <GroupedBarChart
          title="Three categories across six markets"
          subtitle="Grouped bars per region — Nova sample data, 90-day window."
          eyebrow="Comparison"
          categories={byRegion.map((r) => r.region)}
          series={[
            { label: "Electronics", values: byRegion.map((r) => r.Electronics) },
            { label: "Books", values: byRegion.map((r) => r.Books) },
            { label: "Beauty", values: byRegion.map((r) => r.Beauty) },
          ]}
          yLabel="revenue"
          format={fmtMoney}
        />
      );
    },
  },
  {
    id: "horizontal-bar",
    group: "comparison",
    title: "HorizontalBarChart",
    blurb: "Ranked horizontal bars with value labels, share-of-total, benchmark rails and hover notes.",
    tags: ["ranking", "share", "benchmark", "sample data"],
    component: HorizontalBarChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const t = totalsOf(rows);
      const avg = t.revenue / NOVA_REGIONS.length;
      return (
        <HorizontalBarChart
          title="Revenue by market"
          subtitle="Ranked regions with an equal-share benchmark — Nova sample data."
          eyebrow="Comparison"
          items={sumBy(rows, "region").map((r) => ({
            key: NOVA_REGIONS.find((x) => x.id === r.key)?.label ?? r.key,
            value: r.value,
            note: `${fmtPct(r.value / (t.revenue || 1))} of revenue · avg order ${fmtMoney(t.aov)}`,
          }))}
          format={fmtMoney}
          target={{ value: avg, label: "equal-share benchmark" }}
          showShare
        />
      );
    },
  },
  // ------------------------------------------------------------- distribution
  {
    id: "histogram",
    group: "distribution",
    title: "Histogram",
    blurb: "Bin slider, counts/density toggle, μ and median markers, normal overlay — the distribution workhorse.",
    tags: ["bins", "density", "normal", "sample data"],
    component: Histogram as unknown as ComponentType<Record<string, unknown>>,
    render: () => (
      <Histogram
        title="Order values"
        subtitle="480 simulated orders (seeded) — drag the bin slider."
        eyebrow="Distribution"
        xLabel="order value ($)"
        values={orderValueSample().map((s) => s.value)}
        formatValue={(v) => fmtMoney(v)}
      />
    ),
  },
  {
    id: "box",
    group: "distribution",
    title: "BoxPlot",
    blurb: "Five-number summaries with 1.5·IQR fences, jittered points and outlier markers per category.",
    tags: ["quartiles", "outliers", "sample data"],
    component: BoxPlot as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const sample = orderValueSample();
      return (
        <BoxPlot
          title="Order values by category"
          subtitle="Same simulated sample as the violin — the classic box view."
          eyebrow="Distribution"
          xLabel="order value ($)"
          groups={NOVA_CATEGORIES.map((c) => ({
            name: c,
            values: sample.filter((s) => s.category === c).map((s) => s.value),
          }))}
        />
      );
    },
  },
  {
    id: "violin",
    group: "distribution",
    title: "ViolinPlot",
    blurb: "Mirrored KDE shapes with inner quartile box — degrades to an honest strip plot under 8 points.",
    tags: ["KDE", "shape", "strip", "sample data"],
    component: ViolinPlot as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const sample = orderValueSample();
      return (
        <ViolinPlot
          title="Order-value distributions"
          subtitle="Mirrored kernel densities per category — simulated sample, n printed per violin."
          eyebrow="Distribution"
          yLabel="order value ($)"
          format={(v) => fmtMoney(v)}
          groups={NOVA_CATEGORIES.map((c) => ({
            label: c,
            values: sample.filter((s) => s.category === c).map((s) => s.value),
          }))}
        />
      );
    },
  },
  // ------------------------------------------------------------ relationship
  {
    id: "scatter",
    group: "relationship",
    title: "ScatterPlot",
    blurb: "Point clouds with per-group OLS fits and Pearson r; nearest-point hover and click selection.",
    tags: ["correlation", "OLS", "fits", "sample data"],
    component: ScatterPlot as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const perDay = new Map<string, Map<string, { s: number; o: number }>>();
      for (const r of rows) {
        let day = perDay.get(r.date);
        if (!day) perDay.set(r.date, (day = new Map()));
        let e = day.get(r.region);
        if (!e) day.set(r.region, (e = { s: 0, o: 0 }));
        e.s += r.sessions;
        e.o += r.orders;
      }
      const groups = new Map<string, Array<{ x: number; y: number }>>();
      for (const regions of perDay.values()) {
        for (const [region, e] of regions) {
          const arr = groups.get(region) ?? [];
          arr.push({ x: e.s, y: e.o });
          groups.set(region, arr);
        }
      }
      return (
        <ScatterPlot
          title="Sessions vs orders by market"
          subtitle="One point per market per day, fits per market — Nova sample data."
          eyebrow="Relationship"
          xLabel="sessions / day"
          yLabel="orders / day"
          groups={[...groups.entries()].map(([name, points]) => ({ name, points }))}
        />
      );
    },
  },
  {
    id: "bubble",
    group: "relationship",
    title: "BubbleChart",
    blurb: "Three dimensions in one plane — x, y and bubble area, log axes and a size legend.",
    tags: ["3 dimensions", "log axes", "sample data"],
    component: BubbleChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      return (
        <BubbleChart
          title="Market economics"
          subtitle="Orders (log) vs AOV, area ∝ revenue — Nova sample data."
          eyebrow="Relationship"
          xLabel="orders"
          yLabel="AOV ($)"
          sizeLabel="revenue"
          logX
          data={regionBubbles(rows).map((b) => ({
            label: b.region.label,
            x: b.orders,
            y: b.aov,
            size: b.revenue,
            sub: b.region.city,
          }))}
        />
      );
    },
  },
  {
    id: "correlation",
    group: "relationship",
    title: "Correlation matrix",
    blurb: "Diverging Pearson r between measures, computed live from the fact table — colorbar and cell tooltips.",
    tags: ["matrix", "pearson", "diverging", "sample data"],
    component: Heatmap as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const c = measureCorrelation(rows);
      return (
        <Heatmap
          title="Measure correlations"
          subtitle="r between daily per-market measures — genuinely computed."
          eyebrow="Relationship"
          scale="diverging"
          domain={[-1, 1]}
          matrix={c.matrix}
          rowLabels={c.labels}
          colLabels={c.labels}
          formatValue={(v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`}
        />
      );
    },
  },
  // -------------------------------------------------------------- composition
  {
    id: "treemap",
    group: "composition",
    title: "Treemap",
    blurb: "Squarified layout (Bruls et al. 2000) — area exactly ∝ value, hover isolation, share tooltips.",
    tags: ["squarified", "part-to-whole", "hover", "sample data"],
    component: Treemap as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      return (
        <Treemap
          title="Revenue mix by category"
          subtitle="Tile area is exactly proportional — Nova sample data."
          eyebrow="Composition"
          leaves={categoryLeaves(rows)}
          format={fmtMoney}
          unitLabel="revenue"
        />
      );
    },
  },
  {
    id: "heatmap",
    group: "composition",
    title: "Heatmap",
    blurb: "Sequential colour scales over cross-tabs — weekday × week revenue here, with per-cell tooltips.",
    tags: ["matrix", "sequential", "tooltip", "sample data"],
    component: Heatmap as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const heat = weekdayWeekHeat(rows);
      const max = Math.max(1, ...heat.matrix.flat());
      return (
        <Heatmap
          title="Weekly rhythm"
          subtitle="Revenue by weekday × week — Nova sample data."
          eyebrow="Composition"
          scale="sequential"
          domain={[0, max]}
          matrix={heat.matrix}
          rowLabels={heat.dayLabels}
          colLabels={heat.weeks.map((wk) =>
            new Date(`${wk}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
          )}
          formatValue={(v) => (v > 0 ? fmtMoney(v) : "")}
        />
      );
    },
  },
  {
    id: "table",
    group: "composition",
    title: "AnalyticsTable",
    blurb: "Sortable columns, in-cell contribution bars, pinned totals row, row drill callbacks.",
    tags: ["table", "sort", "bars", "totals", "sample data"],
    wide: true,
    component: AnalyticsTable as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const t = totalsOf(rows);
      const catRows = sumBy(rows, "category").map((c) => {
        const cRows = rows.filter((r) => r.category === c.key);
        const orders = cRows.reduce((s, r) => s + r.orders, 0);
        return {
          category: c.key,
          revenue: Math.round(c.value),
          orders,
          aov: orders > 0 ? Math.round((c.value / orders) * 100) / 100 : 0,
          share: Math.round((c.value / (t.revenue || 1)) * 1000) / 10,
        };
      });
      return (
        <AnalyticsTable
          title="Category detail"
          subtitle="Sort any column; bars show each category's share of revenue."
          eyebrow="Composition"
          sample
          rowKey="category"
          columns={[
            { key: "category", label: "Category" },
            { key: "revenue", label: "Revenue", bar: true },
            { key: "orders", label: "Orders" },
            { key: "aov", label: "AOV" },
            { key: "share", label: "Share", suffix: "%" },
          ]}
          rows={catRows}
          totalsRow={{ category: "All categories", revenue: Math.round(t.revenue), orders: t.orders, aov: t.aov, share: 100 }}
        />
      );
    },
  },
  // ---------------------------------------------------------- conversion/flow
  {
    id: "funnel",
    group: "conversion",
    title: "FunnelChart",
    blurb: "Proportional bands with hatched drop-off slabs, step conversion chips and derivation notes.",
    tags: ["funnel", "conversion", "drop-off", "sample data"],
    component: FunnelChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      return (
        <FunnelChart
          title="Session-to-purchase funnel"
          subtitle="Purchases are true counts; upstream stages use the simulation's assumptions."
          eyebrow="Conversion"
          stages={funnelOf(rows)}
          format={fmtInt}
        />
      );
    },
  },
  {
    id: "waterfall",
    group: "conversion",
    title: "WaterfallChart",
    blurb: "Running-total bridge with connectors, semantic colour registers and honest contribution notes.",
    tags: ["bridge", "running total", "P&L", "sample data"],
    component: WaterfallChart as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      return (
        <WaterfallChart
          title="The margin bridge"
          subtitle="Revenue to operating profit — Nova sample data, cost lines from the margin assumptions."
          eyebrow="Conversion"
          steps={marginBridge(rows)}
          format={fmtMoney}
          yLabel="USD"
        />
      );
    },
  },
  {
    id: "sankey",
    group: "conversion",
    title: "SankeyDiagram",
    blurb: "Conserving ribbons channel → category → region, hover isolation, node balance verified at render.",
    tags: ["flow", "conservation", "hover", "sample data"],
    wide: true,
    component: SankeyDiagram as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      const s = buildSankey(rows);
      return (
        <SankeyDiagram
          title="Revenue flow"
          subtitle="Channel → category → region — every node balances."
          eyebrow="Conversion"
          unit=" revenue"
          nodes={s.nodes}
          links={s.links}
        />
      );
    },
  },
  // ----------------------------------------------------------------- geography
  {
    id: "geo",
    group: "geography",
    title: "GeoBubbleMap",
    blurb: "Equirectangular projection, 30° graticule, stylized basemap, area-proportional bubbles at true coordinates.",
    tags: ["map", "projection", "bubbles", "real coordinates"],
    wide: true,
    component: GeoBubbleMap as unknown as ComponentType<Record<string, unknown>>,
    render: () => {
      const { rows } = last90();
      return (
        <GeoBubbleMap
          title="Revenue by market"
          subtitle="The six markets at their true city coordinates on a stylized basemap."
          eyebrow="Geography"
          points={regionBubbles(rows).map((b) => ({
            label: b.region.label,
            sub: `${b.region.city}, ${b.region.country}`,
            lat: b.region.lat,
            lon: b.region.lon,
            value: b.revenue,
          }))}
          format={fmtMoney}
          unitLabel="USD"
          markerLabel="revenue"
        />
      );
    },
  },
];

function addDaysISO(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function findBik(id: string): BikEntry | undefined {
  return BIK_REGISTRY.find((e) => e.id === id);
}

/** Cross-tab heatmap entry used by the dashboard compositions. */
export function BikCategoryRegionDemo(): ReactNode {
  const { rows } = last90();
  const m = categoryRegionMatrix(rows);
  const max = Math.max(1, ...m.matrix.flat());
  return (
    <Heatmap
      title="Category × market"
      subtitle="Where each category sells — Nova sample data."
      eyebrow="Composition"
      scale="sequential"
      domain={[0, max]}
      matrix={m.matrix}
      rowLabels={m.rows}
      colLabels={m.cols}
      formatValue={(v) => (v > 0 ? fmtMoney(v) : "")}
    />
  );
}

/** The ramp preview for the studio header (screen-mode palette). */
export function BikRampPreview(): ReactNode {
  const ramp = seriesFor("screen");
  return (
    <div className="flex items-end gap-1.5">
      {ramp.map((c) => (
        <div key={c} className="group flex-1" title={c}>
          <div className="h-8 rounded-md" style={{ background: c, boxShadow: `0 0 12px ${c}55` }} />
        </div>
      ))}
    </div>
  );
}

