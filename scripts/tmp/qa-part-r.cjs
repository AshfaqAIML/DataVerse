/** Round 30 browser QA (v2) — Part R + the Matplotlib Final, against the
 * PRODUCTION standalone build (localhost:3000).
 * Uses the reload-fallback navigation pattern from prior rounds to defeat
 * the app's known hydration/hash race, then covers: home counts (78/78),
 * Part R page + tabs, all five lessons + PlotDoc cards, a live
 * browser-engine demo run, the exam page, the PASS flow (20/20) and FAIL
 * flow (15/20), home last-attempt state, dark theme, mobile, and zero
 * page errors. */
const { chromium } = require("playwright");

// 0-based correct-option index per exam question (mfx-1..mfx-20)
const CORRECT = [0, 1, 2, 3, 0, 1, 2, 3, 0, 2, 1, 3, 0, 2, 1, 3, 0, 1, 2, 3];

async function go(page, hash, pattern, timeout = 90000) {
  await page.goto(`http://localhost:3100/${hash}`, { waitUntil: "networkidle", timeout: 120000 });
  try {
    await page.waitForFunction(
      (p) => new RegExp(p).test(document.body.textContent || ""),
      pattern,
      { timeout },
    );
    return true;
  } catch {
    await page.reload({ waitUntil: "networkidle", timeout: 120000 });
    try {
      await page.waitForFunction(
        (p) => new RegExp(p).test(document.body.textContent || ""),
        pattern,
        { timeout },
      );
      return true;
    } catch {
      return false;
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // 1. Academy home
  await go(page, "/", "Matplotlib: The Complete Course");
  let body = await page.textContent("body");
  console.log("home catalogue lists the mpl course:", (body || "").includes("Matplotlib: The Complete Course") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-01-home.png" });

  // 2. MPL course home
  await go(page, "#/matplotlib", "published lessons");
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  console.log("hero: 0 of 78 published lessons complete:", /0 of 78 published lessons complete/.test(body || "") ? "PASS" : "FAIL");
  console.log("toc summary 78 of 78 published:", /78 of 78 lessons published/.test(body || "") ? "PASS" : "FAIL");
  console.log("toc lists Part R published (5 lessons, 185 min):", /R\s*The Capstone: Publication Day/.test(body || "") && /5 lessons · 185 min/.test(body || "") ? "PASS" : "FAIL");
  console.log("no part remains 'Not yet published':", !/Not yet published/.test(body || "") ? "PASS" : "FAIL");
  console.log("exam card visible:", /Take the Matplotlib Final/.test(body || "") ? "PASS" : "FAIL");
  console.log("exam card facts (20 q / 45 min / pass 80%):", /20 questions/.test(body || "") && /45 minutes/.test(body || "") && /pass 80% \(16\/20\)/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-02-mplhome.png" });

  // 3. Part R page
  await go(page, "#/matplotlib/part/R", "Planning a Multi-Panel Figure");
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  for (const t of ["Planning a Multi-Panel Figure", "Building the Analysis Dashboard", "Statistical Storytelling with Charts", "Exporting and Quality Control", "The Portfolio Figure Review"]) {
    console.log(`Part R lists "${t}":`, (body || "").includes(t) ? "PASS" : "FAIL");
  }
  await page.screenshot({ path: "/tmp/render/mp-r-03-part.png" });

  // exercises tab
  for (const label of ["Exercises", "Assessment", "Mini project"]) {
    const btns = page.locator("button", { hasText: label });
    for (let i = 0; i < await btns.count(); i++) {
      const b = btns.nth(i);
      if (await b.isVisible()) { await b.click(); break; }
    }
    await page.waitForTimeout(1500);
  }
  body = await page.textContent("body");
  console.log("project title (after tab):", (body || "").includes("Publication Day: The Certified Quarterly Review") ? "PASS" : "FAIL");
  const projBtns = page.locator("button", { hasText: "Exercises" });
  for (let i = 0; i < await projBtns.count(); i++) {
    const b = projBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("exercise mpr-b1:", (body || "").includes("State the plan as geometry") ? "PASS" : "FAIL");
  console.log("exercise mpr-a4:", (body || "").includes("The certification cell") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-04-exercises.png" });

  const asBtns = page.locator("button", { hasText: "Assessment" });
  for (let i = 0; i < await asBtns.count(); i++) {
    const b = asBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("assessment q1 present:", /one primary question and three secondary ones/.test(body || "") ? "PASS" : "FAIL");
  console.log("assessment q8 present:", /measured booleans/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-05-assessment.png" });

  // 4. All five lesson pages + cards
  const lessonChecks = [
    ["mp-74", "Planning a Multi-Panel Figure", "figure(num"],
    ["mp-75", "Building the Analysis Dashboard", "ax.table"],
    ["mp-76", "Statistical Storytelling with Charts", "stairs(values"],
    ["mp-77", "Exporting and Quality Control", "get_supported_filetypes"],
    ["mp-78", "The Portfolio Figure Review", "setp(obj"],
  ];
  for (const [slug, title, card] of lessonChecks) {
    await go(page, `#/matplotlib/lesson/${slug}`, title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    await page.waitForTimeout(2000);
    body = await page.textContent("body");
    console.log(`${slug} renders:`, (body || "").includes(title) ? "PASS" : "FAIL");
    console.log(`${slug} card (${card}):`, (body || "").includes(card) ? "PASS" : "FAIL");
  }
  await page.screenshot({ path: "/tmp/render/mp-r-06-lesson74.png" });

  // 5. mp-78 exam bridge
  body = await page.textContent("body");
  console.log("mp-78 final-exam callout:", (body || "").includes("The Matplotlib Final") && /pass at 80 percent/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-07-mp78-exam-bridge.png" });

  // 6. Exam page (fresh navigation with reload fallback)
  await go(page, "#/matplotlib/exam", "Submit final exam");
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("exam header (Matplotlib Final):", (body || "").includes("Matplotlib Final") ? "PASS" : "FAIL");
  console.log("exam instructions (16/20, 45 minutes):", /You pass at 16\/20/.test(body || "") && /45 minutes/.test(body || "") ? "PASS" : "FAIL");
  const qGroups = page.locator('[aria-label^="Answer options for question"]');
  const groupCount = await qGroups.count();
  console.log("exam renders 20 questions:", groupCount === 20 ? `PASS (${groupCount})` : `FAIL (${groupCount})`);
  const submit = page.locator("button", { hasText: /Submit final exam/ });
  const submitDisabled = await submit.first().isDisabled();
  console.log("submit disabled before answering:", submitDisabled ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-09-exam-top.png" });

  // 7. PASS flow
  for (let q = 1; q <= 20; q++) {
    const group = page.locator(`[aria-label="Answer options for question ${q}"]`);
    await group.locator("button").nth(CORRECT[q - 1]).click();
  }
  await page.waitForTimeout(600);
  const enabled = !(await submit.first().isDisabled());
  console.log("submit enabled after all 20 answered:", enabled ? "PASS" : "FAIL");
  await submit.first().click();
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("PASS flow shows 20/20:", /20\/20/.test(body || "") ? "PASS" : "FAIL");
  console.log("PASS flow says Passed:", /Passed — 80% or better/.test(body || "") ? "PASS" : "FAIL");
  console.log("review shows your answer + correct answer:", /Your answer:/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-10-exam-passed.png" });

  // 8. FAIL flow — retake, 15 correct + 5 wrong
  await page.locator("button", { hasText: "Retake" }).first().click();
  await page.waitForTimeout(1500);
  for (let q = 1; q <= 20; q++) {
    const group = page.locator(`[aria-label="Answer options for question ${q}"]`);
    const idx = q <= 15 ? CORRECT[q - 1] : (CORRECT[q - 1] + 1) % 4;
    await group.locator("button").nth(idx).click();
  }
  await page.locator("button", { hasText: /Submit final exam/ }).first().click();
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("FAIL flow shows 15/20:", /15\/20/.test(body || "") ? "PASS" : "FAIL");
  console.log("FAIL flow says Not yet passed:", /Not yet passed/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-11-exam-failed.png" });

  // 9. Home shows last attempt
  await go(page, "#/matplotlib", "Last attempt");
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  console.log("home shows last attempt 15/20:", /Last attempt: 15\/20/.test(body || "") ? "PASS" : "FAIL");
  console.log("home CTA now says Retake:", /Retake the Matplotlib Final/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-r-12-home-after-exam.png" });

  // 10. Live demo execution in the REAL browser engine (LAST, so the
  //     engine state cannot affect the exam flow above)
  await go(page, "#/matplotlib/lesson/mp-75", "Building the Analysis Dashboard");
  await page.waitForTimeout(2000);
  let demoOk = false;
  try {
    await page.locator("button", { hasText: "Run this figure" }).first().click({ timeout: 30000 });
    await page.waitForFunction(
      () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
      null, { timeout: 180000 },
    );
    demoOk = true;
  } catch { demoOk = false; }
  console.log("browser-engine demo executed (mp-75 dashboard):", demoOk ? "PASS" : "FAIL");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "/tmp/render/mp-r-08-demo-live.png" });

  // 11. Dark theme
  const darkPage = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
  darkPage.on("pageerror", (e) => errors.push("dark pageerror: " + e.message));
  await go(darkPage, "#/matplotlib/lesson/mp-74", "Planning a Multi-Panel Figure");
  await page.waitForTimeout(2000);
  const darkClass = await darkPage.evaluate(() => document.documentElement.className);
  console.log("dark theme applied:", darkClass.includes("dark") ? "PASS" : "FAIL");
  const darkBody = await darkPage.textContent("body");
  console.log("dark lesson renders:", (darkBody || "").includes("Planning a Multi-Panel Figure") ? "PASS" : "FAIL");
  await darkPage.screenshot({ path: "/tmp/render/mp-r-13-dark.png" });

  // 12. Mobile
  const mobPage = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  mobPage.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  await go(mobPage, "#/matplotlib/lesson/mp-78", "The Portfolio Figure Review");
  await page.waitForTimeout(2000);
  const mobBody = await mobPage.textContent("body");
  console.log("mobile mp-78 renders:", (mobBody || "").includes("The Portfolio Figure Review") ? "PASS" : "FAIL");
  const hasScroll = await mobPage.evaluate(() => document.body.scrollHeight > 800);
  console.log("mobile page has full content height:", hasScroll ? "PASS" : "FAIL");
  await mobPage.screenshot({ path: "/tmp/render/mp-r-14-mobile.png" });

  console.log("PAGE ERRORS:", errors.length ? errors.join(" | ").slice(0, 500) : "none");
  await browser.close();
})();
