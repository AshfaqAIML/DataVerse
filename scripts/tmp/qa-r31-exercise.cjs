/** Round 31 exercise-workflow QA — the real learner flow per selected
 *  exercise (one per requested part, tier-rotated from the registry):
 *  open Exercises tab → read task → reveal hint → reveal solution →
 *  type the solution → Run → Check → "Output matches — solved!" badge →
 *  persistence after reload. Part A additionally tests the REJECTED flow
 *  (wrong output shows the expected/actual diff, no badge).
 *  Usage: node scripts/tmp/qa-r31-exercise.cjs a b c
 */
const { chromium } = require("playwright");
const fs = require("fs");
const EXS = JSON.parse(fs.readFileSync(process.env.EXS_FILE ?? __dirname + "/r31-exercises.json", "utf8"));
const letters = process.argv.slice(2).map((s) => s.toUpperCase()).filter((s) => /^[A-R]$/.test(s));
if (!letters.length) { console.error("usage: qa-r31-exercise.cjs a b c"); process.exit(1); }

const BASE = "http://127.0.0.1:3100/";
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) pass++; else { fail++; console.log("FAIL:", name); }
}

async function go(page, hash, pattern, timeout = 45000) {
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

  for (const L of letters) {
    const ex = EXS.find((e) => e.part === L);
    const chip = ex.id.toUpperCase(); // e.g. "MPA-B1"
    const rendered = await go(page, `#/matplotlib/part/${L}`, `Exercises`);
    ok(`part ${L} page renders`, rendered);
    if (!rendered) continue;

    // open the Exercises tab
    const tab = page.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first();
    await tab.click();
    await page.waitForTimeout(1200);

    // the exercise card is the rounded card whose id chip is this exercise
    const card = page.locator(`div.rounded-xl:has(span.font-mono:text-is("${chip}"))`).first();
    ok(`${chip} exercise card present`, (await card.count()) > 0);
    if (!(await card.count())) continue;

    // 1. task text: title + prompt badge concepts
    const cardText1 = await card.textContent();
    ok(`${chip} shows title`, (cardText1 || "").includes(ex.title));
    ok(`${chip} shows prompt (>=120 chars content)`, (cardText1 || "").length > 400);

    // 2. reveal the hint (details/summary — check the open attribute,
    // not text length: collapsed details text is already in textContent)
    const hintSummary = card.locator("summary", { hasText: /hint/i }).first();
    if (await hintSummary.count()) {
      await hintSummary.click();
      await page.waitForTimeout(400);
      const isOpen = await card.locator("details").first().evaluate((d) => d.open).catch(() => false);
      ok(`${chip} hint opens`, isOpen === true);
    } else {
      ok(`${chip} hint opens`, false);
    }

    // 3. reveal the worked solution
    const solBtn = card.locator("button", { hasText: /Show the worked solution/ }).first();
    ok(`${chip} solution reveal button`, (await solBtn.count()) > 0);
    if (await solBtn.count()) {
      await solBtn.click();
      await page.waitForTimeout(500);
      const t = await card.textContent();
      ok(`${chip} solution code shown`, (t || "").includes(ex.solution.trim().split("\n")[1]?.slice(0, 24) ?? "###"));
    }

    const editor = card.locator('textarea[aria-label="Python code editor"]').first();
    const runBtn = card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
    const checkBtn = card.locator("button", { hasText: /^Check$/ }).first();
    ok(`${chip} has editor/run/check`, (await editor.count()) > 0 && (await runBtn.count()) > 0 && (await checkBtn.count()) > 0);

    // 4. THE REJECTED FLOW (part A only): run the starter, check, expect mismatch
    if (L === "A") {
      await editor.fill("import matplotlib\nmatplotlib.use('agg')\nimport matplotlib.pyplot as plt\nprint('wrong answer')");
      await runBtn.click();
      try {
        await card.locator('pre:has-text("wrong answer")').first().waitFor({ timeout: 240000 });
        await checkBtn.click();
        await card.locator('text=Output does not match yet').waitFor({ timeout: 30000 });
        const t = await card.textContent();
        ok(`${chip} wrong answer rejected with diff`, /Expected:/.test(t || "") && /Your output:/.test(t || ""));
        const badge = await card.locator("span", { hasText: /^solved$/ }).count();
        ok(`${chip} no solved badge on wrong answer`, badge === 0);
      } catch { ok(`${chip} wrong answer rejected with diff`, false); ok(`${chip} no solved badge on wrong answer`, false); }
    }

    // 5. the accepted flow: type the solution, run, check
    await editor.fill(ex.solution);
    const t0 = Date.now();
    await runBtn.click();
    let ranOk = false;
    try {
      // wait for the expected output's last line inside the output pre
      const lastLine = (ex.expected || "").trim().split("\n").pop();
      await card.locator(`pre:has-text("${lastLine}")`).first().waitFor({ timeout: 240000 });
      ranOk = true;
    } catch { ranOk = false; }
    const runMs = Date.now() - t0;
    ok(`${chip} solution RUNS and prints expected output`, ranOk);
    console.log(`  (${chip} run+wait: ${(runMs / 1000).toFixed(1)}s)`);

    await checkBtn.click();
    let graded = false;
    try {
      await card.locator("text=Output matches — solved!").waitFor({ timeout: 60000 });
      graded = true;
    } catch { graded = false; }
    ok(`${chip} Check grades PASS`, graded);

    const finalText = await card.textContent();
    ok(`${chip} solved badge appears`, /solved/.test(finalText || ""));

    // 6. persistence (reload, re-enter Exercises tab)
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2500);
    await page.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
    await page.waitForTimeout(1200);
    const card2 = page.locator(`div.rounded-xl:has(span.font-mono:text-is("${chip}"))`).first();
    const t2 = await card2.textContent();
    ok(`${chip} solved state persists after reload`, /solved/.test(t2 || ""));
  }

  console.log(`\nexercise QA (${letters.join("")}): ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 5).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
