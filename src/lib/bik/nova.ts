/**
 * bik/nova.ts — "Nova Retail Co.", the sample business dataset behind the
 * Analytics Studio dashboards and the BI component gallery.
 *
 * HONESTY CONTRACT
 * ----------------
 * This dataset is synthetic: a seeded, deterministic e-commerce simulation
 * built for *teaching* analytics. Every surface that plots it labels it
 * "sample data". Nothing here is presented as a real business's performance.
 * Within the simulation everything is computed, never hand-typed: the daily
 * rows are generated once from a seeded PRNG, and every aggregate — KPI,
 * delta, funnel, waterfall, correlation — is derived from those rows at
 * render time by the pure functions in ./stats.
 *
 * The geography is real: region centroids use genuine city coordinates
 * (public knowledge), so the bubble map projects true lat/lon values.
 */
import { seeded } from "@/components/graphkit/tokens";
import { deltaPct, corr, type TreeLeaf } from "./stats";

// ---------------------------------------------------------------------------
// Dimensions
// ---------------------------------------------------------------------------

export interface NovaRegion {
  id: string;
  label: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  /** market-size multiplier in the simulation */
  weight: number;
}

export const NOVA_REGIONS: NovaRegion[] = [
  { id: "NYC", label: "New York", city: "New York", country: "United States", lat: 40.71, lon: -74.01, weight: 1.3 },
  { id: "LON", label: "London", city: "London", country: "United Kingdom", lat: 51.51, lon: -0.13, weight: 1.0 },
  { id: "MUM", label: "Mumbai", city: "Mumbai", country: "India", lat: 19.08, lon: 72.88, weight: 0.8 },
  { id: "SIN", label: "Singapore", city: "Singapore", country: "Singapore", lat: 1.35, lon: 103.82, weight: 0.7 },
  { id: "SYD", label: "Sydney", city: "Sydney", country: "Australia", lat: -33.87, lon: 151.21, weight: 0.75 },
  { id: "SAO", label: "São Paulo", city: "São Paulo", country: "Brazil", lat: -23.55, lon: -46.63, weight: 0.65 },
];

export const NOVA_CATEGORIES = ["Electronics", "Home & Kitchen", "Apparel", "Books", "Beauty", "Sports"] as const;
export type NovaCategory = (typeof NOVA_CATEGORIES)[number];

export const NOVA_CHANNELS = ["Web", "App", "Store", "Partner"] as const;
export type NovaChannel = (typeof NOVA_CHANNELS)[number];

/** Average order value anchors per category (simulation parameters). */
const CATEGORY_AOV: Record<NovaCategory, number> = {
  Electronics: 210,
  "Home & Kitchen": 85,
  Apparel: 58,
  Books: 24,
  Beauty: 41,
  Sports: 67,
};

/** Daily baseline revenue per category before multipliers (USD). */
const CATEGORY_BASE: Record<NovaCategory, number> = {
  Electronics: 5200,
  "Home & Kitchen": 3100,
  Apparel: 2700,
  Books: 1400,
  Beauty: 1900,
  Sports: 1600,
};

/** Gross-margin assumption per category — drives the waterfall bridge. */
export const CATEGORY_MARGIN: Record<NovaCategory, number> = {
  Electronics: 0.22,
  "Home & Kitchen": 0.48,
  Apparel: 0.55,
  Books: 0.45,
  Beauty: 0.62,
  Sports: 0.41,
};

const CHANNEL_SHARE: Record<NovaChannel, number> = { Web: 0.45, App: 0.35, Store: 0.12, Partner: 0.08 };
const CHANNEL_CONV: Record<NovaChannel, number> = { Web: 0.024, App: 0.031, Store: 0.18, Partner: 0.012 };

// ---------------------------------------------------------------------------
// Row generation — deterministic, lazily built once
// ---------------------------------------------------------------------------

export interface NovaRow {
  /** ISO date, yyyy-mm-dd */
  date: string;
  region: string;
  category: NovaCategory;
  channel: NovaChannel;
  revenue: number;
  orders: number;
  units: number;
  sessions: number;
}

/** 18 months of history ending "yesterday" (so "last 30 days" reads true). */
function dateRange(days: number): string[] {
  const out: string[] = [];
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() - 1);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

const DAYS = 546; // 18 months

let cache: NovaRow[] | null = null;

/** The full fact table (~78k rows), generated once per session. */
export function novaRows(): NovaRow[] {
  if (cache) return cache;
  const rand = seeded(20261125);
  const dates = dateRange(DAYS);
  const rows: NovaRow[] = [];
  const nDates = dates.length;
  for (let di = 0; di < nDates; di++) {
    const iso = dates[di];
    const d = new Date(`${iso}T00:00:00Z`);
    const month = d.getUTCMonth(); // 0 = Jan
    const dow = d.getUTCDay(); // 0 = Sun
    // annual cycle: Nov–Dec festive uplift, January trough
    const festive = month === 10 ? 1.28 : month === 11 ? 1.36 : month === 0 ? 0.86 : month === 1 ? 0.92 : 1;
    // weekly cycle: weekend uplift
    const weekly = dow === 0 || dow === 6 ? 1.24 : dow === 2 ? 0.92 : 1;
    // slow secular growth across the window
    const trend = 1 + 0.22 * (di / (nDates - 1));
    // two seeded promo spikes (flash sales), each ~2 days
    const promo = (di === 197 || di === 198 || di === 412) ? 1.55 : 1;
    for (const region of NOVA_REGIONS) {
      for (const cat of NOVA_CATEGORIES) {
        const base = CATEGORY_BASE[cat];
        const aov = CATEGORY_AOV[cat];
        for (const channel of NOVA_CHANNELS) {
          const noise = 0.9 + rand() * 0.2;
          const revenue = Math.round(
            base * region.weight * CHANNEL_SHARE[channel] * festive * weekly * trend * promo * noise,
          );
          const aovNoise = 0.85 + rand() * 0.3;
          const orders = Math.max(1, Math.round(revenue / (aov * aovNoise)));
          const units = orders * (1 + Math.floor(rand() * 3) * 0.4);
          const convNoise = 0.8 + rand() * 0.4;
          const sessions = Math.round(orders / (CHANNEL_CONV[channel] * convNoise));
          rows.push({ date: iso, region: region.id, category: cat, channel, revenue, orders, units, sessions });
        }
      }
    }
  }
  cache = rows;
  return rows;
}

/** A fresh label for the dataset, used wherever it is shown. */
export const NOVA_BADGE = "Sample data · Nova Retail Co. (synthetic teaching dataset)";

// ---------------------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------------------

export interface NovaFilter {
  /** inclusive ISO date bounds */
  from: string;
  to: string;
  categories?: Set<NovaCategory>;
  regions?: Set<string>;
  channels?: Set<NovaChannel>;
}

export function filterNova(rows: NovaRow[], f: NovaFilter): NovaRow[] {
  return rows.filter(
    (r) =>
      r.date >= f.from &&
      r.date <= f.to &&
      (!f.categories || f.categories.size === 0 || f.categories.has(r.category)) &&
      (!f.regions || f.regions.size === 0 || f.regions.has(r.region)) &&
      (!f.channels || f.channels.size === 0 || f.channels.has(r.channel)),
  );
}

/**
 * Window bounds for the last `n` days ending at `to` (inclusive):
 * `current` starts the n-day window [current, to]; `previous` starts the
 * equal-length window immediately before it. Both are ISO strings.
 */
export function windowEnds(to: string, n: number): { current: string; previous: string } {
  const t = new Date(`${to}T00:00:00Z`);
  const cur = new Date(t);
  cur.setUTCDate(t.getUTCDate() - (n - 1));
  const prev = new Date(cur);
  prev.setUTCDate(cur.getUTCDate() - n);
  return { current: cur.toISOString().slice(0, 10), previous: prev.toISOString().slice(0, 10) };
}

// ---------------------------------------------------------------------------
// Aggregations
// ---------------------------------------------------------------------------

export interface NovaTotals {
  revenue: number;
  orders: number;
  units: number;
  sessions: number;
  aov: number;
  conversion: number;
  rows: number;
  days: number;
}

export function totalsOf(rows: NovaRow[]): NovaTotals {
  let revenue = 0;
  let orders = 0;
  let units = 0;
  let sessions = 0;
  const days = new Set<string>();
  for (const r of rows) {
    revenue += r.revenue;
    orders += r.orders;
    units += r.units;
    sessions += r.sessions;
    days.add(r.date);
  }
  return {
    revenue,
    orders,
    units,
    sessions,
    aov: orders > 0 ? revenue / orders : 0,
    conversion: sessions > 0 ? orders / sessions : 0,
    rows: rows.length,
    days: days.size,
  };
}

export interface SeriesPoint {
  date: string;
  revenue: number;
  orders: number;
  units: number;
  sessions: number;
}

/** Daily aggregate series, sorted ascending by date. */
export function dailySeries(rows: NovaRow[]): SeriesPoint[] {
  const by = new Map<string, SeriesPoint>();
  for (const r of rows) {
    let p = by.get(r.date);
    if (!p) {
      p = { date: r.date, revenue: 0, orders: 0, units: 0, sessions: 0 };
      by.set(r.date, p);
    }
    p.revenue += r.revenue;
    p.orders += r.orders;
    p.units += r.units;
    p.sessions += r.sessions;
  }
  return [...by.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export type Bucket = "week" | "month";

export interface BucketPoint {
  key: string;
  label: string;
  revenue: number;
  orders: number;
  units: number;
  sessions: number;
}

/** Weekly (starting Monday) or monthly bucketing of the daily series. */
export function bucketSeries(rows: NovaRow[], bucket: Bucket): BucketPoint[] {
  const daily = dailySeries(rows);
  const by = new Map<string, BucketPoint>();
  for (const p of daily) {
    const d = new Date(`${p.date}T00:00:00Z`);
    let key: string;
    let label: string;
    if (bucket === "month") {
      key = p.date.slice(0, 7);
      label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
    } else {
      const monday = new Date(d);
      monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
      key = monday.toISOString().slice(0, 10);
      label = d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    }
    let b = by.get(key);
    if (!b) {
      b = { key, label, revenue: 0, orders: 0, units: 0, sessions: 0 };
      by.set(key, b);
    }
    b.revenue += p.revenue;
    b.orders += p.orders;
    b.units += p.units;
    b.sessions += p.sessions;
  }
  return [...by.values()].sort((a, b) => (a.key < b.key ? -1 : 1));
}

/** Sum of one measure grouped by any dimension of the fact table. */
export function sumBy(
  rows: NovaRow[],
  dim: "category" | "region" | "channel",
  measure: "revenue" | "orders" | "units" | "sessions" = "revenue",
): Array<{ key: string; value: number }> {
  const by = new Map<string, number>();
  for (const r of rows) {
    const k = r[dim];
    by.set(k, (by.get(k) ?? 0) + r[measure]);
  }
  return [...by.entries()].map(([key, value]) => ({ key, value })).sort((a, b) => b.value - a.value);
}

/** Category × region revenue matrix (rows = category, cols = region). */
export function categoryRegionMatrix(rows: NovaRow[]): { rows: string[]; cols: string[]; matrix: number[][] } {
  const cats = [...NOVA_CATEGORIES];
  const regions = NOVA_REGIONS.map((r) => r.id);
  const idx = new Map(cats.map((c, i) => [c, i]));
  const ridx = new Map(regions.map((r, i) => [r, i]));
  const matrix = cats.map(() => regions.map(() => 0));
  for (const r of rows) {
    const i = idx.get(r.category);
    const j = ridx.get(r.region);
    if (i !== undefined && j !== undefined) matrix[i][j] += r.revenue;
  }
  return { rows: cats, cols: regions, matrix };
}

/** Weekday × ISO-week revenue heatmap (rows Mon..Sun, one col per week). */
export function weekdayWeekHeat(rows: NovaRow[]): { dayLabels: string[]; weeks: string[]; matrix: number[][] } {
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekSet = new Set<string>();
  const cell = new Map<string, number>();
  for (const r of rows) {
    const d = new Date(`${r.date}T00:00:00Z`);
    const monday = new Date(d);
    monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const wk = monday.toISOString().slice(0, 10);
    weekSet.add(wk);
    const di = (d.getUTCDay() + 6) % 7;
    const key = `${wk}|${di}`;
    cell.set(key, (cell.get(key) ?? 0) + r.revenue);
  }
  const weeks = [...weekSet].sort();
  const matrix = dayLabels.map((_, di) => weeks.map((wk) => cell.get(`${wk}|${di}`) ?? 0));
  return { dayLabels, weeks, matrix };
}

// ---------------------------------------------------------------------------
// Derived analytical views (all computed from the fact table)
// ---------------------------------------------------------------------------

export interface FunnelStage {
  label: string;
  value: number;
  note: string;
}

/**
 * The conversion funnel. `purchases` is the true order count from the rows;
 * upstream stages are derived with the simulation's channel-mix conversion
 * assumptions (documented in the caption, honest about the derivation).
 */
export function funnelOf(rows: NovaRow[]): FunnelStage[] {
  const t = totalsOf(rows);
  const sessions = t.sessions;
  const purchases = t.orders;
  // Documented step rates (product ≈ 5.4%, just above the dataset's typical
  // blended conversion so the chain stays above the true purchase count):
  // engaged 70% of sessions · views 62% of engaged · carts 20% of views ·
  // checkouts 62% of carts. If the true conversion (channel filters can push
  // it past the chain, e.g. Store-only) makes purchases ≥ derived checkout,
  // the middle stages are interpolated between the two TRUE endpoints and
  // every note says so — the funnel never silently bends its own rules.
  const RATES = [0.7, 0.62, 0.2, 0.62];
  const LABELS = ["Engaged visits", "Product views", "Add to cart", "Checkout started"];
  const NOTES = [
    "assumed 70% of sessions browsed a product page",
    "assumed 62% of engaged visits reach a product view",
    "assumed 20% of product views add to cart",
    "assumed 62% of carts reach checkout",
  ];
  let stages: number[] = [sessions];
  for (const r of RATES) stages.push(stages[stages.length - 1] * r);
  const interpolated = purchases >= stages[stages.length - 1];
  if (interpolated) {
    const k = sessions > 0 && purchases > 0 ? Math.log(purchases / sessions) : 0;
    stages = RATES.map((_, i) => sessions * Math.exp((k * (i + 1)) / (RATES.length + 1)));
  }
  const mid = stages.slice(1).map((v, i) => ({
    label: LABELS[i],
    value: Math.round(v),
    note: interpolated ? "interpolated between the true session and purchase counts" : NOTES[i],
  }));
  return [
    { label: "Sessions", value: sessions, note: "summed from rows" },
    ...mid,
    { label: "Purchases", value: purchases, note: "true order count from the data" },
  ];
}

export interface WaterfallStep {
  label: string;
  /** signed change; the first/last are absolute totals when kind = total */
  value: number;
  kind: "total" | "increase" | "decrease";
  note: string;
}

/** The P&L margin bridge: revenue → cost lines → operating profit. */
export function marginBridge(rows: NovaRow[]): WaterfallStep[] {
  const t = totalsOf(rows);
  const byCat = new Map<string, number>();
  for (const r of rows) byCat.set(r.category, (byCat.get(r.category) ?? 0) + r.revenue);
  let cogs = 0;
  for (const [cat, rev] of byCat) cogs += rev * (1 - CATEGORY_MARGIN[cat as NovaCategory]);
  cogs = Math.round(cogs);
  const fulfilment = Math.round(t.revenue * 0.08);
  const marketing = Math.round(t.revenue * 0.115);
  const ops = Math.round(t.revenue * 0.062);
  const profit = t.revenue - cogs - fulfilment - marketing - ops;
  return [
    { label: "Revenue", value: t.revenue, kind: "total", note: "gross revenue in range" },
    { label: "Cost of goods", value: -cogs, kind: "decrease", note: "category mix × gross-margin assumption" },
    { label: "Fulfilment", value: -fulfilment, kind: "decrease", note: "8.0% of revenue" },
    { label: "Marketing", value: -marketing, kind: "decrease", note: "11.5% of revenue" },
    { label: "Operations", value: -ops, kind: "decrease", note: "6.2% of revenue" },
    { label: "Operating profit", value: profit, kind: "total", note: "revenue − all cost lines" },
  ];
}

export interface SankeyFlow {
  from: string;
  to: string;
  value: number;
}

/** Channel → category → region revenue flows (top categories only). */
export function revenueFlows(rows: NovaRow[]): SankeyFlow[] {
  const chCat = new Map<string, number>();
  const catReg = new Map<string, number>();
  for (const r of rows) {
    chCat.set(`${r.channel}|${r.category}`, (chCat.get(`${r.channel}|${r.category}`) ?? 0) + r.revenue);
    catReg.set(`${r.category}|${r.region}`, (catReg.get(`${r.category}|${r.region}`) ?? 0) + r.revenue);
  }
  const flows: SankeyFlow[] = [];
  for (const [k, v] of chCat) flows.push({ from: k.split("|")[0], to: k.split("|")[1], value: v });
  for (const [k, v] of catReg) flows.push({ from: k.split("|")[0], to: k.split("|")[1], value: v });
  return flows;
}

/** Region totals joined with their real coordinates (for the bubble map). */
export function regionBubbles(rows: NovaRow[]): Array<{ region: NovaRegion; revenue: number; orders: number; aov: number }> {
  const by = new Map<string, { revenue: number; orders: number }>();
  for (const r of rows) {
    let e = by.get(r.region);
    if (!e) {
      e = { revenue: 0, orders: 0 };
      by.set(r.region, e);
    }
    e.revenue += r.revenue;
    e.orders += r.orders;
  }
  return NOVA_REGIONS.map((region) => {
    const e = by.get(region.id) ?? { revenue: 0, orders: 0 };
    return { region, revenue: e.revenue, orders: e.orders, aov: e.orders > 0 ? e.revenue / e.orders : 0 };
  }).filter((b) => b.revenue > 0);
}

/** Treemap leaves (category share of revenue), rank-coloured by the caller. */
export function categoryLeaves(rows: NovaRow[]): TreeLeaf[] {
  return sumBy(rows, "category").map((d) => ({ key: d.key, value: d.value }));
}

/**
 * A seeded sample of individual order values per category — the unit-level
 * view the daily rows don't contain. Used by the histogram / box / violin
 * demos and clearly captioned as a simulated sample.
 */
export function orderValueSample(n = 480): Array<{ category: NovaCategory; value: number }> {
  const rand = seeded(777001);
  const out: Array<{ category: NovaCategory; value: number }> = [];
  const cats = [...NOVA_CATEGORIES];
  for (let i = 0; i < n; i++) {
    const cat = cats[Math.floor(rand() * cats.length)];
    const aov = CATEGORY_AOV[cat];
    // multiplicative (lognormal-ish) spread around the category AOV
    const v = aov * Math.exp((rand() - 0.5) * 1.4);
    out.push({ category: cat, value: Math.round(v * 100) / 100 });
  }
  return out;
}

/** Pearson correlation matrix between the fact table's numeric measures. */
export function measureCorrelation(rows: NovaRow[]): { labels: string[]; matrix: number[][] } {
  const labels = ["sessions", "orders", "units", "revenue"];
  const cols: number[][] = [[], [], [], []];
  // aggregate to (date × region) so the correlation is over daily-market rows
  const by = new Map<string, number[]>();
  for (const r of rows) {
    const k = `${r.date}|${r.region}`;
    let e = by.get(k);
    if (!e) {
      e = [0, 0, 0, 0];
      by.set(k, e);
    }
    e[0] += r.sessions;
    e[1] += r.orders;
    e[2] += r.units;
    e[3] += r.revenue;
  }
  for (const e of by.values()) {
    for (let c = 0; c < 4; c++) cols[c].push(e[c]);
  }
  const matrix = labels.map((_, i) => labels.map((_, j) => corr(cols[i], cols[j])));
  return { labels, matrix };
}

// ---------------------------------------------------------------------------
// Period comparison (drives the KPI band)
// ---------------------------------------------------------------------------

export interface KpiCompare {
  totals: NovaTotals;
  prevTotals: NovaTotals;
  revenueDelta: number | null;
  ordersDelta: number | null;
  aovDelta: number | null;
  conversionDelta: number | null;
}

/** Totals for the last `n` days before `to`, vs the `n` days before that. */
export function comparePeriods(rows: NovaRow[], to: string, n: number): KpiCompare {
  const { current, previous } = windowEnds(to, n);
  // current window [current, to]; previous window [previous, current)
  const curRows = rows.filter((r) => r.date >= current && r.date <= to);
  const prevRows = rows.filter((r) => r.date >= previous && r.date < current);
  const totals = totalsOf(curRows);
  const prevTotals = totalsOf(prevRows);
  return {
    totals,
    prevTotals,
    revenueDelta: deltaPct(totals.revenue, prevTotals.revenue),
    ordersDelta: deltaPct(totals.orders, prevTotals.orders),
    aovDelta: deltaPct(totals.aov, prevTotals.aov),
    conversionDelta: deltaPct(totals.conversion, prevTotals.conversion),
  };
}

/** Sparkline data: daily revenue for the last `n` days before `to`. */
export function sparkOf(rows: NovaRow[], to: string, n: number): number[] {
  const { current } = windowEnds(to, n);
  return dailySeries(rows.filter((r) => r.date >= current && r.date <= to)).map((p) => p.revenue);
}
