/**
 * Live verification of the Library Studio (#/libviz) — every demo page,
 * real-computation proof, interaction spot-checks, dark mode, regressions.
 * Resilient: a fresh browser page every few demos so the renderer never
 * accumulates 42 pages of graphics memory.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";

const DEMOS = [
  ["numpy", "numpy-arrays-1d"], ["numpy", "numpy-arrays-2d"], ["numpy", "numpy-arrays-3d"],
  ["numpy", "numpy-shapes"], ["numpy", "numpy-dims"], ["numpy", "numpy-indexing"],
  ["numpy", "numpy-slicing"], ["numpy", "numpy-reshape"], ["numpy", "numpy-broadcast"],
  ["numpy", "numpy-vectorize"], ["numpy", "numpy-matmul"], ["numpy", "numpy-ops"],
  ["pandas", "pandas-dataframe"], ["pandas", "pandas-series"], ["pandas", "pandas-selection"],
  ["pandas", "pandas-filtering"], ["pandas", "pandas-sorting"], ["pandas", "pandas-groupby"],
  ["pandas", "pandas-aggregations"], ["pandas", "pandas-merging"], ["pandas", "pandas-joining"],
  ["pandas", "pandas-pivot"], ["pandas", "pandas-missing"], ["pandas", "pandas-duplicates"],
  ["pandas", "pandas-cleaning"], ["pandas", "pandas-reshaping"],
  ["plotting", "plotting-distributions"], ["plotting", "plotting-relationships"],
  ["plotting", "plotting-comparisons"], ["plotting", "plotting-categories"],
  ["plotting", "plotting-trends"], ["plotting", "plotting-correlations"],
  ["plotting", "plotting-multivariate"],
  ["sklearn", "sklearn-split"], ["sklearn", "sklearn-regression"], ["sklearn", "sklearn-boundary"],
  ["sklearn", "sklearn-clustering"], ["sklearn", "sklearn-pca"], ["sklearn", "sklearn-confusion"],
  ["sklearn", "sklearn-importance"], ["sklearn", "sklearn-learning-curve"],
  ["sklearn", "sklearn-validation-curve"],
];

const TITLES = {
  "numpy-arrays-1d": "One-dimensional arrays", "numpy-arrays-2d": "Two-dimensional arrays",
  "numpy-arrays-3d": "Three-dimensional arrays", "numpy-shapes": "Array shapes",
  "numpy-dims": "Dimensions & axes", "numpy-indexing": "Indexing", "numpy-slicing": "Slicing",
  "numpy-reshape": "Reshaping", "numpy-broadcast": "Broadcasting", "numpy-vectorize": "Vectorization",
  "numpy-matmul": "Matrix multiplication", "numpy-ops": "Array operations",
  "pandas-dataframe": "DataFrames", "pandas-series": "Series", "pandas-selection": "Row & column selection",
  "pandas-filtering": "Filtering", "pandas-sorting": "Sorting", "pandas-groupby": "GroupBy",
  "pandas-aggregations": "Aggregations", "pandas-merging": "Merging", "pandas-joining": "Joining",
  "pandas-pivot": "Pivot tables", "pandas-missing": "Missing values", "pandas-duplicates": "Duplicates",
  "pandas-cleaning": "Data cleaning", "pandas-reshaping": "Reshaping",
  "plotting-distributions": "Statistical distributions", "plotting-relationships": "Relationships",
  "plotting-comparisons": "Comparisons", "plotting-categories": "Categories",
  "plotting-trends": "Trends", "plotting-correlations": "Correlations",
  "plotting-multivariate": "Multivariate data",
  "sklearn-split": "Training & testing datasets", "sklearn-regression": "Regression lines",
  "sklearn-boundary": "Classification boundaries", "sklearn-clustering": "Clustering",
  "sklearn-pca": "PCA", "sklearn-confusion": "Confusion matrices",
  "sklearn-importance": "Feature importance", "sklearn-learning-curve": "Learning curves",
  "sklearn-validation-curve": "Validation curves",
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });

let page = await context.newPage();
const allErrors = [];
const wire = (p) => {
  p.on("console", (m) => { if (m.type() === "error") allErrors.push(`[console] ${m.text().slice(0, 200)}`); });
  p.on("pageerror", (e) => allErrors.push(`[pageerror] ${String(e).slice(0, 200)}`));
  p.on("requestfailed", (r) => {
    const u = r.url();
    if (!u.includes("/vendor/") && !u.includes("_next/webpack") && !u.includes("favicon")) {
      allErrors.push(`[reqfail] ${u.slice(0, 140)} ${r.failure()?.errorText ?? ""}`);
    }
  });
};
wire(page);

let fails = 0;
const fail = (msg) => { fails++; console.log("FAIL " + msg); };
const ok = (msg) => console.log("ok   " + msg);

// ---- 1. catalogue ------------------------------------------------------------
await page.goto(`${BASE}/#/libviz`, { waitUntil: "networkidle" });
await page.waitForTimeout(1800);
const sections = await page.locator("section[aria-labelledby^=lib-]").count();
sections === 4 ? ok("catalogue renders 4 library sections") : fail(`catalogue sections=${sections}`);
await page.screenshot({ path: "scratch/libviz-hub.png" });

// search filters live
await page.fill('input[aria-label="Search demonstrations"]', "pivot");
await page.waitForTimeout(400);
const hitText = await page.locator("p", { hasText: /demonstration/i }).filter({ hasText: /match/ }).first().textContent().catch(() => null);
hitText && /match/.test(hitText) ? ok(`search filters live ("pivot" → "${hitText.trim()}")`) : fail(`search filter: ${hitText}`);
await page.fill('input[aria-label="Search demonstrations"]', "");

// ---- 2. every demo renders with its title, code panel and run button --------
let thin = 0;
for (let i = 0; i < DEMOS.length; i++) {
  const [lib, id] = DEMOS[i];
  if (i > 0 && i % 6 === 0) { await page.close(); page = await context.newPage(); wire(page); }
  const url = `${BASE}/#/libviz/${lib}/${id}`;
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    // the app boots on the home view and applies the hash in an effect;
    // the "run real Python" button only exists on demo pages — wait for it
    await page
      .getByRole("button", { name: /run real Python/i })
      .first()
      .waitFor({ timeout: 15000 })
      .catch(() => {});
    await page.waitForTimeout(250);
    const text = (await page.locator("body").innerText({ timeout: 8000 }).catch(() => "")) ?? "";
    const titleOk = text.includes(TITLES[id]);
    const hasRunBtn = (await page.getByRole("button", { name: /run real Python/i }).count()) >= 1;
    const lenOk = text.length > 800;
    if (!titleOk || !hasRunBtn || !lenOk) {
      thin++;
      fail(`${id}: title=${titleOk} run=${hasRunBtn} len=${text.length}`);
    }
  } catch (e) {
    thin++;
    fail(`${id}: navigation error ${String(e).slice(0, 120)}`);
    try { await page.close(); page = await context.newPage(); wire(page); } catch {}
  }
}
thin === 0 ? ok(`all ${DEMOS.length} demo pages render (title + code panel + run button)`) : fail(`${thin} thin pages`);

// screenshots of one demo per library for visual review
const shots = [
  ["numpy/numpy-broadcast", "libviz-np.png"],
  ["pandas/pandas-groupby", "libviz-pd.png"],
  ["plotting/plotting-trends", "libviz-plt.png"],
  ["sklearn/sklearn-boundary", "libviz-sk.png"],
];
for (const [frag, name] of shots) {
  const title = frag.includes("numpy-broadcast") ? "Broadcasting" : frag.includes("pandas-groupby") ? "GroupBy" : frag.includes("plotting-trends") ? "Trends" : "Classification boundaries";
  await page.goto(`${BASE}/#/libviz/${frag}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction((t) => document.body.innerText.includes(t), title, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(700);
  await page.screenshot({ path: `scratch/${name}`, fullPage: true });
}

// ---- 3. interactions really move the visuals ---------------------------------
// 3a. NumPy slicing — change start slider, expect the slice readout to change
await page.goto(`${BASE}/#/libviz/numpy/numpy-slicing`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "Slicing", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(400);
const preState = async () => await page.locator("body").innerText().catch(() => "");
const t0 = await preState();
const sl = page.locator('input[type=range]').first();
if (await sl.count()) {
  await sl.focus(); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(350);
  const t1 = await preState();
  t0 !== t1 ? ok("slicing: slider changes the visualization state") : fail("slicing: slider had no effect");
} else fail("slicing: no range input found");

// 3b. sklearn validation curve — change k, expect accuracy numbers to change
await page.goto(`${BASE}/#/libviz/sklearn/sklearn-validation-curve`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "Validation curves", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(500);
const v0 = await preState();
const vsl = page.locator('input[type=range]').first();
if (await vsl.count()) {
  await vsl.focus(); await page.keyboard.press("ArrowRight"); await page.waitForTimeout(500);
  const v1 = await preState();
  v0 !== v1 ? ok("validation curve: parameter change recomputes the curve") : fail("validation curve: slider had no effect");
} else fail("validation curve: no range input");

// 3c. plotting distributions — bin slider changes the histogram
await page.goto(`${BASE}/#/libviz/plotting/plotting-distributions`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "Statistical distributions", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(500);
const d0 = await page.locator('svg[role="img"]').first().innerHTML().catch(() => "");
const bsl = page.locator('input[type=range]').first();
if (await bsl.count()) {
  await bsl.focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(500);
  const d1 = await page.locator('svg[role="img"]').first().innerHTML().catch(() => "");
  d0 !== d1 ? ok("distributions: bin slider redraws the histogram") : fail("distributions: bins slider had no effect");
} else fail("distributions: no range input");

// ---- 4. REAL Python execution (honesty check) --------------------------------
// numpy: run the code panel, expect a genuine numpy stdout repr
await page.goto(`${BASE}/#/libviz/numpy/numpy-broadcast`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "Broadcasting", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);
await page.getByRole("button", { name: /run real Python/i }).first().click();
let numpyOut = null;
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(1000);
  const pre = page.locator("pre.whitespace-pre-wrap").first();
  if (await pre.count()) { numpyOut = await pre.textContent(); break; }
}
numpyOut ? ok(`real NumPy executed in-browser (stdout: ${numpyOut.replace(/\s+/g, " ").slice(0, 90)}…)`)
         : fail("NumPy execution produced no stdout");
await page.screenshot({ path: "scratch/libviz-numpy-run.png", fullPage: true });

// pandas: run a pandas code panel
await page.goto(`${BASE}/#/libviz/pandas/pandas-groupby`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "GroupBy", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);
await page.getByRole("button", { name: /run real Python/i }).first().click();
let pdOut = null;
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(1000);
  // stdout pres are uniquely styled whitespace-pre-wrap (the syntax-highlighted
  // code block is not) — this proves real program output, not echoed code
  const pre = page.locator("pre.whitespace-pre-wrap").first();
  if (await pre.count()) { pdOut = await pre.textContent(); break; }
}
pdOut ? ok(`real pandas executed in-browser (stdout: ${pdOut.replace(/\s+/g, " ").slice(0, 90)}…)`)
      : fail("pandas execution produced no stdout");

// matplotlib: expect a rendered <img> figure from the run
await page.goto(`${BASE}/#/libviz/plotting/plotting-relationships`, { waitUntil: "domcontentloaded" });
await page.waitForFunction((t) => document.body.innerText.includes(t), "Relationships", { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(600);
await page.getByRole("button", { name: /run real Python/i }).first().click();
let fig = false;
for (let i = 0; i < 90; i++) {
  await page.waitForTimeout(1000);
  if (await page.locator('img[alt*="matplotlib figure"]').count()) { fig = true; break; }
}
fig ? ok("matplotlib figure rendered in-browser from the run") : fail("matplotlib run produced no figure");
await page.screenshot({ path: "scratch/libviz-plt-run.png", fullPage: true });

// ---- 5. dark mode --------------------------------------------------------------
await page.evaluate(() => localStorage.setItem("theme", "dark"));
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(1100);
const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
isDark ? ok("dark mode applies on libviz") : fail("dark mode class missing");
await page.screenshot({ path: "scratch/libviz-dark.png" });
await page.evaluate(() => localStorage.setItem("theme", "light"));
await page.reload({ waitUntil: "domcontentloaded" });

// ---- 6. regressions: home, labs, playground, visual library --------------------
for (const [hash, name] of [["", "home"], ["labs", "labs-hub"], ["lab/python", "python-playground"], ["visuals", "visual-library"]]) {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1300);
  const len = (await page.locator("body").innerText().catch(() => "")).length ?? 0;
  len > 400 ? ok(`regression ${name}: renders (${len} chars)`) : fail(`regression ${name}: thin (${len})`);
}
// LabsHub links to the studio?
await page.goto(`${BASE}/#labs`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(800);
const hasEntry = (await page.locator("body").innerText()).includes("Library Studio");
hasEntry ? ok("Labs hub links to the Library Studio") : fail("Labs hub missing Library Studio entry");

// ---- report --------------------------------------------------------------------
const uniqErrors = [...new Set(allErrors.map((e) => e.slice(0, 160)))];
console.log("\n=== summary ===");
console.log(`failures: ${fails}`);
console.log(`unique console/network errors: ${uniqErrors.length}`);
uniqErrors.slice(0, 10).forEach((e) => console.log("  " + e));
await browser.close();
process.exit(fails > 0 || uniqErrors.length > 0 ? 1 : 0);
