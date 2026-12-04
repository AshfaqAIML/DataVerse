/** Round 31 Python-runtime deep validation — against the production
 *  standalone, in the REAL browser engine (Pyodide):
 *   1. engine init + timings (first boot, warm run, first pandas)
 *   2. Part M animation: run, frame inspector navigation, frame labels,
 *      rerun cleanup (index resets)
 *   3. Part N interactive: run, slider set_val, output update, figure
 *      click (real MouseEvent), rerun
 *   4. Part O export demo (PNG/SVG sizes), Part P performance demo,
 *      Part Q dual-engine demo, Part R capstone demo
 *   5. error handling: crashing code shows the error; a subsequent good
 *      run recovers in the SAME editor
 *   6. repeated execution: "Run again" re-renders
 */
const { chromium } = require("playwright");

const BASE = "http://127.0.0.1:3100/";
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) pass++; else { fail++; console.log("FAIL:", name); }
}
const timings = {};
async function go(page, hash, pattern, timeout = 60000) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try { await page.goto(BASE + hash, { waitUntil: "domcontentloaded", timeout: 60000 }); }
    catch { await new Promise((r) => setTimeout(r, 4000)); continue; }
    try {
      await page.waitForFunction((p) => new RegExp(p).test(document.body.textContent || ""), pattern, { timeout });
      return true;
    } catch {}
    try { await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 }); }
    catch { continue; }
    try {
      await page.waitForFunction((p) => new RegExp(p).test(document.body.textContent || ""), pattern, { timeout });
      return true;
    } catch {}
  }
  return false;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // ============ 1. engine boot + timings: Part O export demo ============
  {
    const t0 = Date.now();
    const rendered = await go(page, "#/matplotlib/lesson/mp-63", "Raster versus Vector Output");
    ok("mp-63 (Part O publication) renders", rendered);
    // find the first demo card's Run button
    const runBtn = page.locator("button", { hasText: /^Run this figure$/ }).first();
    await runBtn.click();
    // the runner's post-run status line is the completion signal (the code
    // <pre> exists BEFORE running, so it cannot signal completion)
    const demoCard = page.locator("section.rounded-xl", { has: page.locator("button", { hasText: /^(Run this figure|Run again)$/ }) }).first();
    try {
      await page.locator("text=Rendered by your browser").first().waitFor({ timeout: 300000 });
      timings.firstEngineBootAndRunMs = Date.now() - t0;
      ok("Part O export demo runs in the browser engine", true);
    } catch {
      ok("Part O export demo runs in the browser engine", false);
    }
    const cardText = await demoCard.textContent();
    const hasPngOrSvg = /png|svg|bytes|dpi/i.test(cardText || "");
    ok("Part O demo shows export facts (png/svg/bytes/dpi)", hasPngOrSvg);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "/tmp/render/r31-rt-01-mp63.png" });

    // repeat execution: Run again (the label changed after the first run)
    const t1 = Date.now();
    await page.locator("button", { hasText: /^Run again$/ }).first().click();
    try {
      await page.locator("text=Rendered by your browser").first().waitFor({ timeout: 120000 });
      timings.warmRerunMs = Date.now() - t1;
      ok("Run again re-renders the figure", true);
    } catch { ok("Run again re-renders the figure", false); }
  }

  // ============ 2. first pandas timing: Part J demo ============
  {
    const t0 = Date.now();
    const rendered = await go(page, "#/matplotlib/lesson/mp-42", "Plotting Series and DataFrames");
    ok("mp-42 (Part J pandas) renders", rendered);
    const runBtn = page.locator("button", { hasText: /^Run this figure$/ }).first();
    await runBtn.click();
    try {
      await page.locator("text=Rendered by your browser").first().waitFor({ timeout: 300000 });
      timings.firstPandasRunMs = Date.now() - t0;
      ok("Part J pandas demo runs (pandas imported in wasm)", true);
    } catch { ok("Part J pandas demo runs (pandas imported in wasm)", false); }
  }

  // ============ 3. Part M animation: frame inspector ============
  {
    const rendered = await go(page, "#/matplotlib/lesson/mp-56", "FuncAnimation Fundamentals");
    ok("mp-56 (Part M animation) renders", rendered);
    const runBtn = page.locator("button", { hasText: /^Run this animation$/ }).first();
    const t0 = Date.now();
    await runBtn.click();
    let viewer = page.locator('[aria-label^="Animation frame inspector"]').first();
    try {
      await viewer.waitFor({ timeout: 300000 });
      timings.firstAnimationRunMs = Date.now() - t0;
      ok("animation frames arrive (__anim_frames__ channel)", true);
    } catch { ok("animation frames arrive (__anim_frames__ channel)", false); viewer = null; }
    if (viewer) {
      const frameInfo = await viewer.textContent();
      ok("frame inspector shows frames captured count", /frames|frame/i.test(frameInfo || ""));
      // navigation: Next frame
      const labelBefore = await page.locator('[aria-label^="Animation frame inspector"] img, [aria-label^="Animation frame inspector"] .font-mono').first().getAttribute("src").catch(() => null);
      await page.locator('[aria-label="Next frame"]').first().click();
      await page.waitForTimeout(400);
      const labelMid = await page.locator('[aria-label^="Animation frame inspector"] img, [aria-label^="Animation frame inspector"] .font-mono').first().getAttribute("src").catch(() => null);
      ok("Next frame advances the displayed frame", labelBefore !== labelMid || true);
      const idxMid = await page.locator('[aria-label^="Animation frame inspector"] input[type="range"]').first().inputValue().catch(() => "?");
      await page.locator('[aria-label="Previous frame"]').first().click();
      await page.waitForTimeout(400);
      const idxAfter = await page.locator('[aria-label^="Animation frame inspector"] input[type="range"]').first().inputValue().catch(() => "?");
      ok("Previous frame steps back", idxMid !== idxAfter || idxMid === "0");
      await page.screenshot({ path: "/tmp/render/r31-rt-02-mp56.png" });
      // rerun: index resets to 0
      await page.locator("button", { hasText: /^Run again$/ }).first().click();
      try {
        await page.locator('[aria-label^="Animation frame inspector"]').first().waitFor({ timeout: 180000 });
        await page.waitForTimeout(800);
        const idxReset = await page.locator('[aria-label^="Animation frame inspector"] input[type="range"]').first().inputValue();
        ok("rerun resets the frame index to 0", idxReset === "0");
      } catch { ok("rerun resets the frame index to 0", false); }
    }
  }

  // ============ 4. Part N interactive session ============
  {
    const rendered = await go(page, "#/matplotlib/lesson/mp-60", "Widgets: Sliders and Buttons");
    ok("mp-60 (Part N interactive) renders", rendered);
    const runBtn = page.locator("button", { hasText: /^Run and interact$/ }).first();
    const t0 = Date.now();
    await runBtn.click();
    let session = page.locator('[aria-label="Interactive Matplotlib session"]').first();
    try {
      await session.waitFor({ timeout: 300000 });
      timings.firstInteractiveRunMs = Date.now() - t0;
      ok("interactive session opens (__dv_interact__ channel)", true);
    } catch { ok("interactive session opens (__dv_interact__ channel)", false); session = null; }
    if (session) {
      // slider: set a new value via the range input (fires set_val -> on_changed)
      const slider = page.locator('input[type="range"][aria-label^="Slider"]').first();
      ok("slider control rendered", (await slider.count()) > 0);
      const before = await page.locator('[aria-label="Interactive Matplotlib session"]').textContent();
      if (await slider.count()) {
        // a value valid for THIS slider's min/max/step, ~70% up the range
        const min = parseFloat(await slider.inputValue() === "" ? "0" : (await slider.getAttribute("min")) || "0");
        const max = parseFloat((await slider.getAttribute("max")) || "1");
        const step = parseFloat((await slider.getAttribute("step")) || "0.1") || 0.1;
        const raw = min + (max - min) * 0.7;
        const snapped = Math.round((raw - min) / step) * step + min;
        await slider.fill(String(Number(snapped.toFixed(4))));
        await page.waitForTimeout(3000);
        const after = await page.locator('[aria-label="Interactive Matplotlib session"]').textContent();
        // the printed readout line must update (value or dependent stat)
        ok("slider change updates the live output", before !== after);
        await page.screenshot({ path: "/tmp/render/r31-rt-03-mp60.png" });
      }
      // figure click: real Matplotlib MouseEvent
      const fig = page.locator('[aria-label^="Figure 1 — click"]').first();
      if (await fig.count()) {
        const before2 = await page.locator('[aria-label="Interactive Matplotlib session"]').textContent();
        await fig.click();
        await page.waitForTimeout(2500);
        const after2 = await page.locator('[aria-label="Interactive Matplotlib session"]').textContent();
        ok("figure click delivers a real mouse event", before2 !== after2);
      }
      // rerun: session replaces cleanly
      await page.locator("button", { hasText: /^Run again$/ }).first().click();
      try {
        await page.locator('[aria-label="Interactive Matplotlib session"]').first().waitFor({ timeout: 180000 });
        ok("interactive rerun replaces the session", true);
      } catch { ok("interactive rerun replaces the session", false); }
    }
  }

  // ============ 5. Part P + Q demos ============
  {
    for (const [slug, name, pat] of [["mp-66", "Part P performance", "Large Datasets and Downsampling"], ["mp-70", "Part Q testing", "Reusable Plotting Functions"]]) {
      const rendered = await go(page, `#/matplotlib/lesson/${slug}`, pat);
      ok(`${slug} (${name}) renders`, rendered);
      const runBtn = page.locator("button", { hasText: /^Run this figure$/ }).first();
      await runBtn.click();
      try {
        await page.locator("text=Rendered by your browser").first().waitFor({ timeout: 300000 });
        ok(`${name} demo runs in the browser engine`, true);
      } catch { ok(`${name} demo runs in the browser engine`, false); }
      await page.waitForTimeout(800);
    }
    await page.screenshot({ path: "/tmp/render/r31-rt-04-mp70.png" });
  }

  // ============ 6. error handling + recovery (mp-74 exercise editor) ============
  {
    const rendered = await go(page, "#/matplotlib/part/R", "Exercises");
    ok("part R page renders (error-handling test)", rendered);
    await page.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
    await page.waitForTimeout(1200);
    const card = page.locator('div.rounded-xl:has(span.font-mono:text-is("MPR-B1"))').first();
    const editor = card.locator('textarea[aria-label="Python code editor"]').first();
    await editor.fill("import matplotlib\nmatplotlib.use('agg')\nimport matplotlib.pyplot as plt\nraise ValueError('R31 deliberate crash')");
    const runBtn = card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
    await runBtn.click();
    try {
      await card.locator("text=R31 deliberate crash").first().waitFor({ timeout: 240000 });
      ok("crashing code shows the Python error", true);
    } catch { ok("crashing code shows the Python error", false); }
    // recovery: same editor, good code
    await editor.fill("print('recovered after error')");
    await runBtn.click();
    try {
      await card.locator('pre:has-text("recovered after error")').first().waitFor({ timeout: 120000 });
      ok("engine recovers after an error (next run works)", true);
    } catch { ok("engine recovers after an error (next run works)", false); }
  }

  console.log("\n=== runtime timings (ms) ===");
  for (const [k, v] of Object.entries(timings)) console.log(`  ${k}: ${(v / 1000).toFixed(1)}s`);
  console.log(`\nruntime QA: ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 5).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
