/** Round 31 deployed-site QA — against the LIVE production release at
 *  data-verse-azure.vercel.app (the current deployed build; the Round 31
 *  repairs deploy with the follow-up push and are re-verified then).
 *  Read-only navigation + one REAL browser-engine demo run (Pyodide is
 *  client-side; no server-side learner records are touched).
 */
const { chromium } = require("playwright");

const BASE = "https://data-verse-azure.vercel.app/";
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) pass++; else { fail++; console.log("FAIL:", name); }
}
async function go(page, hash, pattern, timeout = 60000) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try { await page.goto(BASE + hash, { waitUntil: "domcontentloaded", timeout: 90000 }); }
    catch { await new Promise((r) => setTimeout(r, 4000)); continue; }
    try {
      await page.waitForFunction((p) => new RegExp(p).test(document.body.textContent || ""), pattern, { timeout });
      return true;
    } catch {}
    try { await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }); }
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
  const failedChunks = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("requestfailed", (r) => { if (r.url().includes("_next/") || r.url().includes("vendor/")) failedChunks.push(r.url().slice(-70)); });

  // 1. academy home
  const homeOk = await go(page, "/", "DataVerse|Matplotlib");
  ok("deployed: academy home renders", homeOk);
  let body = await page.textContent("body");
  ok("deployed: lists the Matplotlib course", /Matplotlib: The Complete Course/.test(body || ""));

  // 2. mpl course home
  const mplOk = await go(page, "#/matplotlib", "published");
  body = await page.textContent("body");
  ok("deployed: mpl course home renders", mplOk);
  ok("deployed: 78 of 78 lessons published", /78 of 78 lessons published/.test(body || ""));
  ok("deployed: exam card present", /Take the Matplotlib Final/.test(body || ""));
  ok("deployed: Part R listed (5 lessons, 185 min)", /5 lessons · 185 min/.test(body || ""));

  // 3. sample pages across the course (all published parts)
  const samples = [
    ["#/matplotlib/part/A", "First Light: Seeing Data"],
    ["#/matplotlib/part/J", "Matplotlib with NumPy and Pandas"],
    ["#/matplotlib/part/R", "The Capstone: Publication Day"],
    ["#/matplotlib/lesson/mp-01", "What Data Visualization Is"],
    ["#/matplotlib/lesson/mp-42", "Plotting Series and DataFrames"],
    ["#/matplotlib/lesson/mp-78", "The Portfolio Figure Review"],
  ];
  for (const [hash, pattern] of samples) {
    const r = await go(page, hash, pattern);
    ok(`deployed: ${pattern.slice(0, 36)} renders`, r);
  }

  // 4. exam page renders the 20-question paper
  const examOk = await go(page, "#/matplotlib/exam", "Submit final exam");
  ok("deployed: exam page renders", examOk);
  const groups = await page.locator('[aria-label^="Answer options for question"]').count();
  ok(`deployed: exam renders 20 questions (${groups})`, groups === 20);

  // 5. live engine demo on the DEPLOYED site (real network, vendored engine)
  const demoOk = await go(page, "#/matplotlib/lesson/mp-75", "Building the Analysis Dashboard");
  ok("deployed: mp-75 lesson renders", demoOk);
  const runBtn = page.locator("button", { hasText: /^Run this figure$/ }).first();
  await runBtn.click();
  let ran = false;
  try {
    await page.locator("text=Rendered by your browser").first().waitFor({ timeout: 300000 });
    ran = true;
  } catch { ran = false; }
  ok("deployed: REAL engine demo runs (Pyodide from the live site)", ran);
  await page.screenshot({ path: "/tmp/render/r31-deployed-demo.png" });

  // 6. mobile viewport on the deployed site
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await go(mob, "#/matplotlib/lesson/mp-78", "The Portfolio Figure Review");
  const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok("deployed: mobile 390x844 no horizontal overflow", overflow <= 2);
  await mob.close();

  // 7. runtime health
  ok("deployed: zero page errors", errors.length === 0);
  ok("deployed: zero failed chunk/asset requests", failedChunks.length === 0);

  console.log(`\ndeployed QA: ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 4).join(" | ") : "none");
  console.log("failed assets:", failedChunks.length ? failedChunks.slice(0, 4).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
