/**
 * Live verification of the Machine Learning Laboratory (#/mllab) — all 36
 * demos render and compute, interactions move real numbers, lesson and
 * subject embeds work, and existing surfaces are unbroken.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";

const DEMOS = [
  ["supervised", "linear-regression", "Linear regression"],
  ["supervised", "multiple-regression", "Multiple regression"],
  ["supervised", "polynomial-regression", "Polynomial regression"],
  ["supervised", "logistic-regression", "Logistic regression"],
  ["supervised", "knn", "k-nearest neighbours"],
  ["supervised", "decision-tree", "Decision trees"],
  ["supervised", "random-forest", "Random forests"],
  ["supervised", "svm", "Support vector machines"],
  ["supervised", "boundaries", "Classification boundaries"],
  ["unsupervised", "kmeans", "K-means clustering"],
  ["unsupervised", "hierarchical", "Hierarchical clustering"],
  ["unsupervised", "dbscan", "DBSCAN"],
  ["unsupervised", "pca", "Principal Component Analysis"],
  ["unsupervised", "mds", "Dimensionality reduction"],
  ["unsupervised", "anomaly", "Anomaly detection"],
  ["evaluation", "confusion", "Confusion matrices"],
  ["evaluation", "accuracy", "Accuracy"],
  ["evaluation", "precision-recall", "Precision & recall"],
  ["evaluation", "f1", "F1 scores"],
  ["evaluation", "roc", "ROC curves"],
  ["evaluation", "auc", "AUC"],
  ["evaluation", "learning-curve", "Learning curves"],
  ["evaluation", "validation-curve", "Validation curves"],
  ["evaluation", "residuals", "Residual plots"],
  ["evaluation", "importance", "Feature importance"],
  ["deep", "architecture", "Neural network architectures"],
  ["deep", "neuron", "Neuron connections"],
  ["deep", "forward", "Forward propagation"],
  ["deep", "backprop", "Backpropagation"],
  ["deep", "activations", "Activation functions"],
  ["deep", "losses", "Loss functions"],
  ["deep", "gradient-descent", "Gradient descent"],
  ["deep", "epochs", "Training epochs"],
  ["deep", "loss-curves", "Loss curves"],
  ["deep", "accuracy-curves", "Accuracy curves"],
  ["deep", "attention", "Transformer attention"],
];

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
      allErrors.push(`[reqfail] ${u.slice(0, 140)}`);
    }
  });
};
wire(page);

let fails = 0;
const fail = (m) => { fails++; console.log("FAIL " + m); };
const ok = (m) => console.log("ok   " + m);

// ---- 1. catalogue ------------------------------------------------------------
await page.goto(`${BASE}/#/mllab`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Machine Learning Laboratory"), null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1200);
const sections = await page.locator("section[aria-labelledby^=bench-]").count();
sections === 4 ? ok("catalogue renders 4 benches") : fail(`catalogue benches=${sections}`);
await page.screenshot({ path: "scratch/mllab-hub.png" });

// search filters
await page.fill('input[aria-label="Search demonstrations"]', "roc");
await page.waitForTimeout(400);
const hit = await page.locator("p", { hasText: /match/ }).first().textContent().catch(() => null);
hit && /match/.test(hit) ? ok(`search filters live ("roc" → "${hit.trim()}")`) : fail(`search: ${hit}`);
await page.fill('input[aria-label="Search demonstrations"]', "");

// ---- 2. every demo renders + has interactive controls -----------------------
let thin = 0;
for (let i = 0; i < DEMOS.length; i++) {
  const [bench, id, title] = DEMOS[i];
  if (i > 0 && i % 6 === 0) { await page.close(); page = await context.newPage(); wire(page); }
  const url = `${BASE}/#/mllab/${bench}/${id}`;
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    // wait for the demo title (breadcrumb) or the MLFrame subtitle
    await page.waitForFunction((t) => document.body.innerText.includes(t), title, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const text = await page.locator("body").innerText().catch(() => "");
    const titleOk = text.toLowerCase().includes(title.toLowerCase());
    // parameter controls can be sliders, segmented controls or chips
    const hasRange = (await page.locator('input[type=range]').count()) >= 1;
    const hasButtons = (await page.locator("button").count()) >= 3;
    const lenOk = text.length > 800;
    if (!titleOk || !(hasRange || hasButtons) || !lenOk) {
      thin++;
      fail(`${id}: title=${titleOk} ranges=${hasRange} buttons=${hasButtons} len=${text.length}`);
    }
  } catch (e) {
    thin++;
    fail(`${id}: nav error ${String(e).slice(0, 100)}`);
    try { await page.close(); page = await context.newPage(); wire(page); } catch {}
  }
}
thin === 0 ? ok(`all ${DEMOS.length} demos render (title + parameter controls)`) : fail(`${thin} thin demos`);

// screenshots for visual review (one per bench)
for (const [bench, id, name] of [
  ["supervised", "svm", "mllab-svm.png"],
  ["unsupervised", "hierarchical", "mllab-hac.png"],
  ["evaluation", "roc", "mllab-roc.png"],
  ["deep", "epochs", "mllab-epochs.png"],
]) {
  await page.goto(`${BASE}/#/mllab/${bench}/${id}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction((t) => document.body.innerText.includes(t), id === "hierarchical" ? "Hierarchical clustering" : id === "svm" ? "Support vector machines" : id === "roc" ? "ROC curves" : "Training epochs", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(900);
  await page.screenshot({ path: `scratch/${name}`, fullPage: true });
}

// ---- 3. interactions recompute real numbers ---------------------------------
// 3a. SVM kernel switch changes the boundary + support-vector readouts
await page.goto(`${BASE}/#/mllab/supervised/svm`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Support vector machines"), null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(800);
const svm0 = await page.locator("body").innerText();
await page.getByRole("button", { name: "RBF kernel" }).click();
await page.waitForTimeout(600);
const svm1 = await page.locator("body").innerText();
svm0 !== svm1 ? ok("svm: kernel switch recomputes the model") : fail("svm: kernel switch changed nothing");
// switch to rings dataset — the boundary geometry must actually change
const svgBeforeRings = await page.locator("svg[role=img]").first().innerHTML().catch(() => "");
await page.getByRole("button", { name: "concentric rings" }).click();
await page.waitForTimeout(700);
const svgAfterRings = await page.locator("svg[role=img]").first().innerHTML().catch(() => "");
svgBeforeRings !== svgAfterRings
  ? ok("svm: dataset switch redraws the boundary (svg geometry changed)")
  : fail("svm: dataset switch changed nothing");

// 3b. polynomial degree slider changes the readouts (degree + RMSE)
await page.goto(`${BASE}/#/mllab/supervised/polynomial-regression`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Polynomial regression"), null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(900);
const poly0 = await page.locator("body").innerText();
await page.locator('input[type=range]').first().focus();
for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
await page.waitForTimeout(700);
const poly1 = await page.locator("body").innerText();
poly0 !== poly1 ? ok("polynomial: degree slider moves the fit and its RMSE readouts") : fail("polynomial: slider changed nothing");

// 3c. epochs stepper retrains (accuracy readout changes)
await page.goto(`${BASE}/#/mllab/deep/epochs`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Training epochs"), null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(1200);
const ep0 = await page.locator("body").innerText();
await page.locator('input[type=range]').last().focus();
for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
await page.waitForTimeout(1500);
const ep1 = await page.locator("body").innerText();
ep0 !== ep1 ? ok("epochs: stepper retrains the network (readouts change)") : fail("epochs: stepper changed nothing");

// 3d. attention heatmap hover shows the cell arithmetic
await page.goto(`${BASE}/#/mllab/deep/attention`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Transformer attention"), null, { timeout: 15000 }).catch(() => {});
await page.waitForTimeout(900);
const rects = page.locator("svg[role=img] rect");
const nRects = await rects.count();
nRects > 20 ? ok(`attention heatmap renders (${nRects} cells)`) : fail(`attention cells=${nRects}`);
await rects.nth(10).hover();
await page.waitForTimeout(300);
const hoverTxt = await page.locator("body").innerText();
/softmax\(/.test(hoverTxt) ? ok("attention: hover shows the real softmax arithmetic") : fail("attention: hover text missing");

// ---- 4. integration: lesson + subject + labs hub ------------------------------
// 4a. stats lesson d-5 embeds the residuals + linear-regression demos
await page.goto(`${BASE}/#/stats/lesson/sd-09`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
let lessonTxt = await page.locator("body").innerText();
let embedded = lessonTxt.includes("residual") && (await page.locator("svg[role=img]").count()) > 0;
if (!embedded) {
  // try scrolling to the visuals section / other lesson id pattern
  await page.goto(`${BASE}/#/stats/part-d`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  const lessonLink = page.getByRole("link", { name: /Reading a Regression/i }).first();
  if (await lessonLink.count()) {
    await lessonLink.click();
    await page.waitForTimeout(2500);
    lessonTxt = await page.locator("body").innerText();
    embedded = lessonTxt.includes("residual") && (await page.locator("svg[role=img]").count()) > 0;
  }
}
embedded ? ok("stats lesson 'Reading a Regression Honestly' embeds the ML demos") : fail("stats d-5 embed not found");
await page.screenshot({ path: "scratch/mllab-lesson-embed.png", fullPage: true });

// 4b. numpy h-03 lesson embeds linear-regression
await page.goto(`${BASE}/#/numpy/lesson/h-03`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
const npTxt = await page.locator("body").innerText();
const npEmbed = npTxt.toLowerCase().includes("least squares, live") && (await page.locator("svg[role=img]").count()) > 0;
npEmbed ? ok("numpy h-03 lesson embeds 'Least squares, live'") : fail("numpy h-03 embed missing");

// 4c. subject pages show "Interactive models"
for (const slug of ["supervised-learning", "model-evaluation", "neural-networks"]) {
  await page.goto(`${BASE}/#/subject/${slug}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.innerText.includes("Interactive models"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(600);
  const txt = await page.locator("body").innerText();
  const has = txt.includes("Interactive models");
  const demoCards = await page.locator("button", { hasText: /open the|→/ }).count();
  has ? ok(`subject ${slug}: Interactive models section`) : fail(`subject ${slug}: missing section`);
}

// 4d. labs hub links to the ML Laboratory
await page.goto(`${BASE}/#labs`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
const labsTxt = await page.locator("body").innerText();
labsTxt.includes("Machine Learning Laboratory") ? ok("Labs hub links to the ML Laboratory") : fail("Labs hub missing ML Laboratory entry");

// ---- 5. dark mode + mobile ------------------------------------------------------
await page.evaluate(() => localStorage.setItem("theme", "dark"));
await page.goto(`${BASE}/#/mllab/evaluation/roc`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("ROC curves"), null, { timeout: 15000 }).catch(() => {});
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
isDark ? ok("dark mode applies on the ML Lab") : fail("dark mode class missing");
await page.screenshot({ path: "scratch/mllab-dark.png" });
await page.evaluate(() => localStorage.setItem("theme", "light"));

// mobile
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const mp = await mob.newPage();
mp.on("pageerror", (e) => allErrors.push(`[mob pageerror] ${String(e).slice(0, 160)}`));
for (const [bench, id] of [["", ""], ["supervised", "logistic-regression"], ["deep", "epochs"], ["evaluation", "roc"]]) {
  await mp.goto(`${BASE}/#/mllab${bench ? `/${bench}/${id}` : ""}`, { waitUntil: "domcontentloaded" });
  await mp.waitForTimeout(2200);
  const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  overflow <= 2 ? ok(`mobile ${id || "hub"}: no horizontal overflow (${overflow}px)`) : fail(`mobile ${id || "hub"}: overflow ${overflow}px`);
}
await mp.screenshot({ path: "scratch/mllab-mobile.png" });
await mob.close();

// ---- 6. regressions --------------------------------------------------------------
for (const [hash, name] of [["", "home"], ["labs", "labs-hub"], ["lab/python", "playground"], ["visuals", "visual-library"], ["libviz", "library-studio"]]) {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1400);
  const len = (await page.locator("body").innerText().catch(() => "")).length ?? 0;
  len > 400 ? ok(`regression ${name}: renders (${len} chars)`) : fail(`regression ${name}: thin (${len})`);
}

// ---- report ------------------------------------------------------------------------
const uniq = [...new Set(allErrors.map((e) => e.slice(0, 160)))];
console.log("\n=== summary ===");
console.log(`failures: ${fails}`);
console.log(`unique console/network errors: ${uniq.length}`);
uniq.slice(0, 10).forEach((e) => console.log("  " + e));
await browser.close();
process.exit(fails > 0 || uniq.length > 0 ? 1 : 0);
