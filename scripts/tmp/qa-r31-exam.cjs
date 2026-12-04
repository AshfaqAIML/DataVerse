/** Round 31 final-exam QA — against the production standalone.
 *  Fresh browser context (clean localStorage) so no real learner state is
 *  touched; localStorage is cleared again at the end.
 *  Covers: 20 questions render, submit gating, the 16/20 EXACT pass
 *  boundary (Round 30 tested 20/20 and 15/20 — the sharp edge 80% == 16
 *  is new), 15/20 fail, timer display, retake, persistence across reload
 *  and navigation, review (Your answer/Correct answer), and the exam card
 *  eligibility on the course home.
 */
const { chromium } = require("playwright");
const fs = require("fs");

const BASE = "http://127.0.0.1:3100/";
// correct-option index per exam question (mfx-1..mfx-20), from the registry
const CORRECT = JSON.parse(fs.readFileSync(__dirname + "/r31-exam-answers.json", "utf8"));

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
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // 0. eligibility: the exam card on the course home (publication gate)
  const homeOk = await go(page, "#/matplotlib", "Take the Matplotlib Final");
  let homeBody = await page.textContent("body");
  ok("course home shows the exam card", homeOk);
  ok("exam card facts (20 q / 45 min / 16 of 20)", /20 questions/.test(homeBody || "") && /45 minutes/.test(homeBody || "") && /16\/20/.test(homeBody || ""));
  await page.screenshot({ path: "/tmp/render/r31-exam-00-home.png" });

  // 1. exam page render
  const examOk = await go(page, "#/matplotlib/exam", "Submit final exam");
  ok("exam page renders", examOk);
  let body = await page.textContent("body");
  ok("header: Matplotlib Final", (body || "").includes("Matplotlib Final"));
  ok("instructions: 16/20 and 45 minutes", /You pass at 16\/20/.test(body || "") && /45 minutes/.test(body || ""));
  const groups = page.locator('[aria-label^="Answer options for question"]');
  ok("20 question groups", (await groups.count()) === 20);
  const submit = page.locator("button", { hasText: /Submit final exam/ }).first();
  ok("submit disabled before any answer", await submit.isDisabled());
  await page.screenshot({ path: "/tmp/render/r31-exam-01-top.png" });

  // 2. duration guidance: the exam presents "45 minutes" (advisory — the
  // platform's final exams are untimed and retakeable BY DESIGN: no
  // countdown, no deadline auto-submit; documented as a Round 31 finding)
  const durationChip = await page.locator("span", { hasText: /45 minutes/ }).first().textContent().catch(() => null);
  ok("duration guidance (45 min chip) displayed", !!durationChip && /20 questions/.test(durationChip || ""));

  // 3. partial answers: submit still disabled until ALL 20 answered
  for (let q = 1; q <= 19; q++) {
    await page.locator(`[aria-label="Answer options for question ${q}"]`).locator("button").nth(CORRECT[q - 1]).click();
  }
  await page.waitForTimeout(400);
  ok("submit still disabled with 19/20 answered", await submit.isDisabled());
  await page.locator('[aria-label="Answer options for question 20"]').locator("button").nth((CORRECT[19] + 1) % 4).click();
  await page.waitForTimeout(400);
  ok("submit enabled when all 20 answered", !(await submit.isDisabled()));
  // change the last answer (answer-change behavior before submission)
  await page.locator('[aria-label="Answer options for question 20"]').locator("button").nth(CORRECT[19]).click();
  await page.waitForTimeout(300);

  // 4. submit: 20/20 — the all-correct flow
  await submit.click();
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  ok("20/20 shows perfect score", /20\/20/.test(body || ""));
  ok("20/20 says Passed", /Passed — 80% or better/.test(body || ""));
  await page.screenshot({ path: "/tmp/render/r31-exam-02-perfect.png" });

  // 5. retake -> EXACT boundary 16/20 (exactly 80% must PASS)
  await page.locator("button", { hasText: "Retake" }).first().click();
  await page.waitForTimeout(1500);
  for (let q = 1; q <= 20; q++) {
    const idx = q <= 16 ? CORRECT[q - 1] : (CORRECT[q - 1] + 1) % 4;
    await page.locator(`[aria-label="Answer options for question ${q}"]`).locator("button").nth(idx).click();
  }
  await page.locator("button", { hasText: /Submit final exam/ }).first().click();
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  ok("boundary 16/20 PASSES (>= 80%)", /16\/20/.test(body || "") && /Passed — 80% or better/.test(body || ""));
  await page.screenshot({ path: "/tmp/render/r31-exam-03-boundary16.png" });

  // 6. retake -> 15/20 FAIL (just below)
  await page.locator("button", { hasText: "Retake" }).first().click();
  await page.waitForTimeout(1500);
  for (let q = 1; q <= 20; q++) {
    const idx = q <= 15 ? CORRECT[q - 1] : (CORRECT[q - 1] + 1) % 4;
    await page.locator(`[aria-label="Answer options for question ${q}"]`).locator("button").nth(idx).click();
  }
  await page.locator("button", { hasText: /Submit final exam/ }).first().click();
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  ok("15/20 FAILS (below 80%)", /15\/20/.test(body || "") && /Not yet passed/.test(body || ""));
  ok("review shows Your answer and the correct answers", /Your answer:/.test(body || ""));
  await page.screenshot({ path: "/tmp/render/r31-exam-04-fail15.png" });

  // 7. persistence: reload keeps the last attempt; home shows it
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  ok("result persists across reload", /15\/20/.test(body || "") && /Not yet passed/.test(body || ""));
  // navigation away and back
  await go(page, "#/matplotlib", "Last attempt");
  let hb = await page.textContent("body");
  ok("home shows Last attempt: 15/20", /Last attempt: 15\/20/.test(hb || ""));
  ok("home CTA says Retake", /Retake the Matplotlib Final/.test(hb || ""));
  await go(page, "#/matplotlib/exam", "Retake");
  body = await page.textContent("body");
  ok("exam re-entry shows the retained attempt state", /15\/20/.test(body || "") || /Retake/.test(body || ""));

  // 8. leave NO test state behind
  await context.clearCookies();
  await page.evaluate(() => { try { localStorage.clear(); } catch {} });
  await page.waitForTimeout(300);

  console.log(`\nexam QA: ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 5).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
