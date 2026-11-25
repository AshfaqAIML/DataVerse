/**
 * DOM-text verification of the new A1/A2 final-exam surfaces (v2).
 * Correct expected strings for ScoredReview (heading is aria-only;
 * visible result text: "Your answer:", "Passed — ", "N/30", "Retake").
 * Run: node scripts/audit/exam-dom.cjs
 */
const { chromium } = require("playwright");

const BASE = "http://localhost:3000/";
let failures = 0;
const check = (label, ok, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? "  — " + extra : ""}`);
  if (!ok) failures++;
};

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  // --- Python exam page (clean storage) -----------------------------------
  await page.goto(BASE + "#/course/exam", { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  let text = (await page.textContent("body")).replace(/\s+/g, " ");
  check("py exam: title", text.includes("Python End-of-Subject Assessment"));
  check("py exam: meta line", text.includes("45 minutes · 30 questions · pass 80%"));
  check("py exam: pass threshold line", text.includes("You pass at 24/30"));
  check("py exam: breadcrumb", text.includes("Python course"));
  check("py exam: 30 question cards", (await page.locator('div.rounded-xl.border.bg-card').count()) >= 30);

  // answer every question (first option), then submit
  const groups = page.locator('[role="group"]');
  for (let i = 0; i < await groups.count(); i++) {
    await groups.nth(i).locator("button").first().click();
  }
  const submitLabel = await page.getByRole("button", { name: /Submit final exam/ }).textContent();
  check("py exam: submit button counts all answered", /30\/30 answered/.test(submitLabel || ""), submitLabel?.trim());
  await page.getByRole("button", { name: /Submit final exam/ }).click();
  await page.waitForTimeout(500);
  text = (await page.textContent("body")).replace(/\s+/g, " ");
  check("py exam: result view renders", text.includes("Your answer:"));
  check("py exam: score line", /\d+\/30/.test(text));
  check("py exam: pass/fail verdict", text.includes("Passed —") || text.includes("Not yet passed"));
  check("py exam: retake button", text.includes("Retake"));

  // --- exam result persists in the store -----------------------------------
  await page.goto(BASE + "#/course", { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  text = (await page.textContent("body")).replace(/\s+/g, " ");
  check("py home: exam card present", text.includes("The end-of-subject assessment"));
  check("py home: exam name", text.includes("Python End-of-Subject Assessment"));
  check(
    "py home: CTA (retake after submit)",
    text.includes("Retake the final exam"),
    text.match(/(Preview|Take|Retake) the final exam/)?.[0] ?? "no CTA found"
  );
  check("py home: score badge", /\d+\/30/.test(text));

  // --- SQL exam page (clean check of content only) -------------------------
  await page.goto(BASE + "#/sql/exam", { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  text = (await page.textContent("body")).replace(/\s+/g, " ");
  check("sql exam: title", text.includes("SQL End-of-Subject Assessment"));
  check("sql exam: meta line", text.includes("45 minutes · 28 questions · pass 80%"));
  check("sql exam: pass threshold", text.includes("You pass at 23/28"));
  check("sql exam: q1 present", text.includes("colleagues table"));
  check("sql exam: last question present", text.includes("A bank transfer is two UPDATEs"));
  check("sql exam: 28 question cards", (await page.locator('div.rounded-xl.border.bg-card').count()) >= 28);

  // --- SQL home exam card ---------------------------------------------------
  await page.goto(BASE + "#/sql", { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  text = (await page.textContent("body")).replace(/\s+/g, " ");
  check("sql home: exam card present", text.includes("The end-of-subject assessment"));
  check("sql home: exam name", text.includes("SQL End-of-Subject Assessment"));
  check(
    "sql home: CTA",
    /(Preview|Take|Retake) the final exam/.test(text),
    text.match(/(Preview|Take|Retake) the final exam/)?.[0] ?? "no CTA found"
  );

  // --- navigation: home CTA routes to the exam page -------------------------
  await page.getByRole("button", { name: /(Preview|Take|Retake) the final exam/ }).first().click();
  await page.waitForTimeout(1200);
  check("sql home: CTA navigates to exam", page.url().includes("#/sql/exam"));

  // --- a clean context starts unsubmitted (no stale storage) ----------------
  const fresh = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const fp = await fresh.newPage();
  await fp.goto(BASE + "#/course/exam", { waitUntil: "networkidle", timeout: 90000 }).catch(() => {});
  await fp.waitForTimeout(1200);
  const ftext = (await fp.textContent("body")).replace(/\s+/g, " ");
  check("fresh visitor: exam unsubmitted", ftext.includes("Submit final exam") && !ftext.includes("Your answer:"));
  await fresh.close();

  check("no page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close();
  console.log(failures === 0 ? "\nALL EXAM SURFACE CHECKS PASS" : `\n${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})();
