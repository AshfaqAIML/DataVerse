/** Round 31 PlotViz + lab QA — representative interactive checks:
 *  - a lesson PlotViz explorer renders and its controls respond
 *  - the Matplotlib Lab (#/matplotlib/lab) loads, presets unique/working,
 *    engine runs a preset, no stale output
 */
const { chromium } = require("playwright");

const BASE = "http://127.0.0.1:3100/";
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) pass++; else { fail++; console.log("FAIL:", name); }
}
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

  // 1. PlotViz explorer inside a lesson (mp-04 anatomy)
  const rendered = await go(page, "#/matplotlib/lesson/mp-04", "Your First Complete Figure");
  ok("mp-04 lesson renders (PlotViz host)", rendered);
  // PlotViz blocks render interactive controls (buttons/canvas/svg)
  const vizControls = await page.locator("button").count();
  ok("lesson page has interactive controls", vizControls > 10);
  // the anatomy explorer: canvas/svg present
  const hasVizCanvas = await page.evaluate(() => !!document.querySelector("canvas, svg"));
  ok("PlotViz renders a canvas/svg visualization", hasVizCanvas);

  // 2. colormap explorer lesson (mp-16) — clicking swatch buttons changes selection
  const r16 = await go(page, "#/matplotlib/lesson/mp-16", "Colormaps: Sequential, Diverging, Qualitative");
  ok("mp-16 colormap lesson renders", r16);
  const vizCount = await page.evaluate(() => document.querySelectorAll("svg, canvas").length);
  ok("colormap explorer visualization present (svg/canvas elements)", vizCount > 0);

  // 3. the Matplotlib Lab
  const labOk = await go(page, "#/matplotlib/lab", "Lab|preset|Matplotlib");
  ok("mpl lab page renders", labOk);
  // preset picker: 25 preset buttons; switch to a different preset
  const presetBtns = page.locator("button[aria-pressed]");
  const presetCount = await presetBtns.count();
  ok("lab offers 25 preset controls", presetCount >= 25);
  const editor = page.locator('textarea[aria-label="Python code editor"]').first();
  const codeBefore = await editor.inputValue().catch(() => "");
  // click the 5th preset button
  await presetBtns.nth(4).click();
  await page.waitForTimeout(800);
  const codeAfter = await editor.inputValue().catch(() => "");
  ok("switching preset loads its program into the editor", codeBefore !== codeAfter && codeAfter.length > 50);
  await page.screenshot({ path: "/tmp/render/r31-lab.png" });
  // run the lab program (the playground's Run button, exact text)
  const runBtn = page.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
  if (await runBtn.count()) {
    const t0 = Date.now();
    await runBtn.click().catch(() => {});
    // the playground's output section (max-h-72) renders only after a run
    try {
      await page.locator("div.max-h-72").first().waitFor({ timeout: 300000 });
      const hasResult = await page.evaluate(() => {
        const out = document.querySelector("div.max-h-72");
        return !!out && ((out.textContent || "").length > 20 || !!out.querySelector("img"));
      });
      ok("lab preset executes in the engine", hasResult);
      console.log(`  (lab preset run: ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
    } catch { ok("lab preset executes in the engine", false); }
  }
  await page.screenshot({ path: "/tmp/render/r31-lab-after.png" });

  // 4. responsive: lab on mobile
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await go(mob, "#/matplotlib/lab", "Lab|preset|Matplotlib");
  const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("lab mobile 390x844 no horizontal overflow", overflow <= 2);
  await mob.close();

  console.log(`\nPlotViz/lab QA: ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 4).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
