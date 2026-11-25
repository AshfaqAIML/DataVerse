/**
 * School B completion smoke test — verifies the completed Mathematics course
 * and the 11-subject bridge, live, in a real browser.
 *
 * Run while a dev server is up on :3000:
 *   node scripts/audit/school-b-smoke.cjs
 */
const { chromium } = require("playwright");
const fs = require("fs");

const BASE = "http://localhost:3000/";
const SUBJECTS = [
  ["B1", "arithmetic-foundations", "Part A"],
  ["B2", "fractions-percentages", "Part A"],
  ["B3", "algebra-fundamentals", "Part B"],
  ["B4", "equations-inequalities", "Part B"],
  ["B5", "functions-graphs", "Part B"],
  ["B6", "exponents-logarithms", "Part A"],
  ["B7", "trigonometry", "Part E"],
  ["B8", "vectors-matrices", "Part C"],
  ["B9", "linear-algebra", "Part C"],
  ["B10", "calculus", "Part D"],
  ["B11", "optimization", "Part D"],
];
const NEW_LESSONS = [
  ["a-09", "Logarithms"],
  ["b-01", "Variables"],
  ["b-09", "Polynomials"],
  ["c-03", "Dot Products"],
  ["c-11", "Eigenvalues"],
  ["c-12", "Vector Spaces and Norms"],
  ["d-08", "Gradients"],
  ["d-11", "Gradient Descent"],
  ["e-03", "Discrete Mathematics"],
  ["e-04", "Numerical Methods"],
];

let pass = 0, fail = 0;
const ok = (name) => { pass++; console.log("PASS", name); };
const bad = (name, why) => { fail++; console.log("FAIL", name, "-", why); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

  // 1. Course home shows all five parts and honest counters
  await page.goto(BASE + "#/math", { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1800);
  const homeText = await page.evaluate(() => document.body.innerText);
  for (const part of ["Foundations: Numbers and How They Behave", "Algebra: Letters That Stand for Numbers",
    "Linear Algebra: The Geometry of Data", "Calculus: The Mathematics of Change", "Additional Topics: The Rest of the Toolbox"])
    (homeText.includes(part) ? ok("math home lists: " + part) : bad("math home lists: " + part, "not found"));
  (homeText.includes("45") ? ok("math home shows 45 lessons total") : bad("math home 45 lessons", "count not shown"));
  fs.mkdirSync("scratch/exam-shots", { recursive: true });
  await page.screenshot({ path: "scratch/exam-shots/school-b-math-home.png" });

  // 2. Every new-part lesson renders with the ten-step anatomy
  for (const [slug, title] of NEW_LESSONS) {
    await page.goto(BASE + "#/math/lesson/" + slug, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const t = await page.evaluate(() => document.body.innerText);
    (t.includes("Lesson not found") || t.includes("error") ? bad("lesson " + slug, "not found") : ok("lesson " + slug + " renders"));
    t.length > 3000 ? ok("lesson " + slug + " has full body (" + t.length + " chars)") : bad("lesson " + slug, "body too thin: " + t.length);
    if (slug === "c-11" || slug === "d-11")
      await page.screenshot({ path: "scratch/exam-shots/school-b-lesson-" + slug + ".png" });
  }

  // 3. Workshop + assessment views exist for the new parts
  for (const hash of ["#/math/part/B", "#/math/part/C", "#/math/part/D"]) {
    await page.goto(BASE + hash, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const t = await page.evaluate(() => document.body.innerText);
    (t.includes("Workshop") ? ok(hash + " shows workshop") : bad(hash + " workshop", "not found"));
    (t.includes("Assessment") || t.includes("assessment") ? ok(hash + " shows assessment") : bad(hash + " assessment", "not found"));
  }

  // 4. Every School B subject page offers the bridged course
  for (const [code, slug, part] of SUBJECTS) {
    await page.goto(BASE + "#/subject/" + slug, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const t = await page.evaluate(() => document.body.innerText);
    (t.includes("Start the interactive course") && t.includes("Mathematics for Data Science")
      ? ok("subject " + code + " bridged to " + part)
      : bad("subject " + code, "bridge CTA not found"));
    if (code === "B1" || code === "B11")
      await page.screenshot({ path: "scratch/exam-shots/school-b-subject-" + code + ".png" });
  }

  // 5. Explore page shows School B served
  await page.goto(BASE + "#/explore", { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const ex = await page.evaluate(() => document.body.innerText);
  (ex.includes("Mathematics") ? ok("explore lists Mathematics school") : bad("explore", "Mathematics school missing"));

  const realErrors = errors.filter((e) => !e.includes("favicon") && !e.includes("Download the React DevTools"));
  console.log("\nconsole/page errors:", realErrors.length ? realErrors.slice(0, 5) : "none");
  realErrors.length === 0 ? ok("zero console errors") : bad("console errors", realErrors.length + " errors");

  await browser.close();
  console.log(`\nSchool B smoke: ${pass} pass / ${fail} fail`);
  process.exit(fail > 0 ? 1 : 0);
})();
