/**
 * Route-integrity verification: for every audited route, load it the way a
 * real user would (direct deep-link), wait for hydration, and assert
 * route-specific content markers. Also captures h1 + main text snippets to
 * prove the screenshots audited earlier were the right views.
 */
const { chromium } = require("playwright");

const BASE = "http://localhost:3000/";
// [label, hash, expect-in-body (regex), mustNotInclude]
const CHECKS = [
  ["home", "#/", /THE DATA-SCIENCE|From first principles/i, null],
  ["explore", "#/explore", /Explore the curriculum|catalogue/i, null],
  ["roadmap", "#/roadmap", /Roadmap/i, null],
  ["projects", "#/projects", /project/i, null],
  ["career", "#/career", /Career Centre|career/i, null],
  ["placement", "#/placement", /placement/i, null],
  ["school-math", "#/school/mathematics", /Mathematics/i, null],
  ["subject-math", "#/subject/mathematics", /Mathematics/i, null],
  ["python-home", "#/course", /Python Programming Course|From your first print/i, null],
  ["python-part", "#/part/B", /Part B/i, null],
  ["python-lesson", "#/lesson/a-01", /Why Python|Python for Data Work/i, null],
  ["sql-home", "#/sql", /SQL/i, null],
  ["sql-lesson", "#/sql/lesson/a-01", /SQL|SELECT|query/i, null],
  ["math-home", "#/math", /Mathematics for Data Science|algebra/i, null],
  ["math-lesson", "#/math/lesson/a-01", /Numbers|number|algebra|equation/i, null],
  ["numpy-home", "#/numpy", /NumPy/i, null],
  ["numpy-lesson", "#/numpy/lesson/b-01", /NumPy|array/i, null],
  ["classical-home", "#/classical", /Classical Artificial Intelligence/i, null],
  ["classical-lesson", "#/classical/lesson/a-01", /search|agent|logic|Classical/i, null],
  ["dataviz-home", "#/visuals", /visualization|Data Visualization|library/i, null],
  ["labs", "#/labs", /Learning Laboratories/i, null],
  ["lab-python", "#/lab/python", /Python|lab/i, null],
  ["lab-sql", "#/lab/sql", /SQL|lab/i, null],
  ["assessments", "#/assessments", /assessment|quiz|sign in/i, null],
  ["playground", "#/playground", /Playground|Python/i, null],
  ["sql-lab", "#/sql-lab", /SQL Laborator|PostgreSQL|query/i, null],
];

(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  let pass = 0, fail = 0;
  for (const [label, hash, expect, mustNot] of CHECKS) {
    try {
      await page.goto(BASE + hash, { waitUntil: "networkidle", timeout: 45000 });
    } catch {}
    await page.waitForTimeout(2500); // hydration + data
    const txt = await page.evaluate(() => document.body.innerText.slice(0, 4000));
    const h1 = await page.evaluate(() => document.querySelector("h1")?.textContent?.trim().slice(0, 60) || "(none)");
    const hashNow = await page.evaluate(() => location.hash);
    let ok = expect.test(txt);
    let why = "";
    if (ok && mustNot && mustNot.test(txt)) { ok = false; why = "contains forbidden: " + mustNot; }
    if (hashNow !== hash && hash !== "#/") { ok = false; why = `hash reverted to '${hashNow}'`; }
    if (ok) pass++; else fail++;
    console.log(`${ok ? "PASS" : "FAIL"} ${label.padEnd(17)} h1="${h1}" ${why}`);
  }
  console.log(`\n${pass}/${pass + fail} routes verified`);
  await browser.close();
})();
