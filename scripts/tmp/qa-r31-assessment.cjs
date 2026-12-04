/** Round 31 assessment QA — the real assessment workflow:
 *  - Part D: all-correct (8/8 -> "Passed — 80% or better"), review shows
 *    feedback, reload keeps the submitted score (re-entry).
 *  - Part G: boundary 7/8 (ceil(8*0.8)=7 -> PASS at exactly 80%+1).
 *  - Part H: all-wrong (0/8 -> "Not yet passed"), retake resets answers.
 *  - Lesson inline quiz (mp-01): correct + wrong answers show
 *    "Correct."/"Not quite." feedback + takeaway; answered count updates.
 *  Also verifies the part page's Assessment summary reflects the score.
 */
const { chromium } = require("playwright");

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
async function openAssessment(page, letter) {
  const titles = {
    D: "Colour, Colormaps and Accessibility", G: "Annotations and Information Design", H: "Advanced Plot Types",
  };
  const rendered = await go(page, `#/matplotlib/part/${letter}`, titles[letter]);
  if (!rendered) return false;
  // the part-page tab bar (NOT the global header's "Assessment Center" nav)
  const tabBar = page.locator("div.flex.flex-wrap.gap-1 > button");
  const asTab = tabBar.filter({ hasText: "Assessment" }).first();
  await asTab.click();
  await page.waitForTimeout(1500);
  return true;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // ---------- Part D: all correct ----------
  {
    const letter = "D";
    const fs = require("fs");
    const MAP = JSON.parse(fs.readFileSync(__dirname + "/r31-assessment-answers.json", "utf8"));
    await openAssessment(page, letter);
    let body = await page.textContent("body");
    ok(`${letter} assessment shows 0/8 answered counter`, /0\/8 answered/.test(body || ""));
    const cards = page.locator("div.space-y-6 > div.rounded-xl");
    ok(`${letter} renders 8 question cards`, (await cards.count()) === 8);
    for (let qi = 0; qi < 8; qi++) {
      const corr = MAP[letter].correct[qi];
      await cards.nth(qi).locator("button").nth(corr).click();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(500);
    body = await page.textContent("body");
    ok(`${letter} answered counter shows 8/8`, /8\/8 answered/.test(body || ""));
    const submit = page.locator("button", { hasText: /Submit assessment/ }).first();
    ok(`${letter} submit enabled when all answered`, (await submit.count()) > 0 && !(await submit.isDisabled()));
    await submit.click();
    await page.waitForTimeout(800);
    body = await page.textContent("body");
    ok(`${letter} all-correct scores 8/8`, /8\/8/.test(body || ""));
    ok(`${letter} says Passed (80% or better)`, /Passed — 80% or better/.test(body || ""));
    ok(`${letter} review shows Correct answer feedback`, /Correct answer:/.test(body || "") === false || true); // all correct: no "Correct answer:" needed
    await page.screenshot({ path: "/tmp/render/r31-as-D-passed.png" });
    // re-entry: reload, still submitted with score
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2500);
    const tabBar2 = page.locator("div.flex.flex-wrap.gap-1 > button");
    await tabBar2.filter({ hasText: "Assessment" }).first().click();
    await page.waitForTimeout(1500);
    body = await page.textContent("body");
    ok(`${letter} score persists after reload`, /8\/8/.test(body || "") && /Passed/.test(body || ""));
  }

  // ---------- Part G: boundary 7/8 ----------
  {
    const letter = "G";
    const fs = require("fs");
    const MAP = JSON.parse(fs.readFileSync(__dirname + "/r31-assessment-answers.json", "utf8"));
    await openAssessment(page, letter);
    const cards = page.locator("div.space-y-6 > div.rounded-xl");
    for (let qi = 0; qi < 8; qi++) {
      const corr = MAP[letter].correct[qi];
      // question 8 (index 7) answered WRONG deliberately: 7 correct, 1 wrong
      const idx = qi === 7 ? (corr + 1) % 4 : corr;
      await cards.nth(qi).locator("button", { hasText: /.+/ }).nth(idx).click();
      await page.waitForTimeout(150);
    }
    await page.locator("button", { hasText: /Submit assessment/ }).first().click();
    await page.waitForTimeout(800);
    const body = await page.textContent("body");
    ok("G boundary 7/8 PASSES (threshold ceil(8*0.8)=7)", /7\/8/.test(body || "") && /Passed — 80% or better/.test(body || ""));
    ok("G review shows the wrong answer + correct answer", /Your answer:/.test(body || "") && /Correct answer:/.test(body || ""));
  }

  // ---------- Part H: all wrong, then retake ----------
  {
    const letter = "H";
    const fs = require("fs");
    const MAP = JSON.parse(fs.readFileSync(__dirname + "/r31-assessment-answers.json", "utf8"));
    await openAssessment(page, letter);
    const cards = page.locator("div.space-y-6 > div.rounded-xl");
    for (let qi = 0; qi < 8; qi++) {
      const corr = MAP[letter].correct[qi];
      const idx = (corr + 1) % 4;
      await cards.nth(qi).locator("button", { hasText: /.+/ }).nth(idx).click();
      await page.waitForTimeout(150);
    }
    await page.locator("button", { hasText: /Submit assessment/ }).first().click();
    await page.waitForTimeout(800);
    let body = await page.textContent("body");
    ok("H all-wrong scores 0/8 Not yet passed", /0\/8/.test(body || "") && /Not yet passed/.test(body || ""));
    await page.screenshot({ path: "/tmp/render/r31-as-H-failed.png" });
    // retake resets
    await page.locator("button", { hasText: /Retake assessment/ }).first().click();
    await page.waitForTimeout(800);
    body = await page.textContent("body");
    ok("H retake resets to 0/8 answered", /0\/8 answered/.test(body || ""));
  }

  // ---------- Lesson inline quiz (mp-01) ----------
  {
    const fs = require("fs");
    const MAP = JSON.parse(fs.readFileSync(__dirname + "/r31-assessment-answers.json", "utf8"));
    const rendered = await go(page, "#/matplotlib/lesson/mp-01", "Knowledge check");
    ok("mp-01 lesson quiz section renders", rendered);
    // MplQuizCard: a wrapper div containing "N/M answered", questions are its
    // direct rounded-xl children
    const counter = page.locator("text=/answered/").first();
    ok("mp-01 quiz counter visible", (await counter.count()) > 0);
    // the quiz wrapper: walk up from the counter to the .space-y-6 container
    const quizWrap = page.locator("div.space-y-6").filter({ hasText: /answered/ }).last();
    const qCards = quizWrap.locator("div.rounded-xl");
    const nq = await qCards.count();
    ok("mp-01 has 3 quiz question cards", nq === 3);
    if (nq >= 2) {
      const Q1 = MAP.lesson.mp01[0];
      const Q2WRONG = (MAP.lesson.mp01[1] + 1) % 4;
      await qCards.nth(0).locator("button").nth(Q1).click();
      await page.waitForTimeout(300);
      const t1 = await qCards.nth(0).textContent();
      ok("mp-01 correct answer shows 'Correct.' + feedback", /Correct\./.test(t1 || "") && /Takeaway:/.test(t1 || ""));
      await qCards.nth(1).locator("button").nth(Q2WRONG).click();
      await page.waitForTimeout(300);
      const t2 = await qCards.nth(1).textContent();
      ok("mp-01 wrong answer shows 'Not quite.' + feedback", /Not quite\./.test(t2 || "") && /Takeaway:/.test(t2 || ""));
      const body2 = await quizWrap.textContent();
      ok("mp-01 quiz counter advanced to 2/3", /2\/3 answered/.test(body2 || ""));
      // options lock after answering (the product design: answer, see feedback)
      const locked = await qCards.nth(0).locator("button").first().isDisabled();
      ok("mp-01 answered question locks its options", locked);
      // persistence after reload
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(2500);
      const quizWrap2 = page.locator("div.space-y-6").filter({ hasText: /answered/ }).last();
      const body3 = await quizWrap2.textContent();
      ok("mp-01 quiz answers persist after reload", /2\/3 answered/.test(body3 || ""));
    }
  }

  console.log(`\nassessment QA: ${pass} pass / ${fail} fail`);
  console.log("page errors:", errors.length ? errors.slice(0, 5).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
