/**
 * Final School A smoke test: every learner-facing surface of the five
 * School A subjects answers 200-equivalent (SPA renders without error)
 * and shows its key content. Run: node scripts/audit/school-a-smoke.cjs
 */
const { chromium } = require("playwright");

const ROUTES = [
  // A1 Python
  ["#/course", ["The Complete Python Programming Course", "end-of-subject assessment"]],
  ["#/part/j", ["Python for Data Science"]],
  ["#/lesson/j-05", []],
  ["#/course/exam", ["Python End-of-Subject Assessment", "30 questions"]],
  // A2 SQL
  ["#/sql", ["The Complete SQL & PostgreSQL Course", "end-of-subject assessment"]],
  ["#/sql/part/j", []],
  ["#/sql/lesson/j-06", []],
  ["#/sql/exam", ["SQL End-of-Subject Assessment", "28 questions"]],
  ["#/sql/cases", ["case studies"]],
  // A3 Git
  ["#/git", ["Git & GitHub"]],
  ["#/git/exam", ["Git & GitHub End-of-Subject Assessment", "20 questions"]],
  // A4 Jupyter
  ["#/jupyter", ["Jupyter Notebook"]],
  ["#/jupyter/exam", ["Jupyter End-of-Subject Assessment", "16 questions"]],
  // A5 ProgFund
  ["#/progfund", ["Programming Fundamentals"]],
  ["#/progfund/exam", ["Programming Fundamentals Assessment", "28 questions"]],
  // subject + school pages
  ["#/school/programming", ["Programming"]],
  ["#/subject/python", ["Python from Zero to Advanced"]],
  ["#/subject/programming-fundamentals", ["Programming Fundamentals"]],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e}`));
  let failures = 0;

  for (const [hash, needles] of ROUTES) {
    await page
      .goto("http://localhost:3000/" + hash, { waitUntil: "networkidle", timeout: 90000 })
      .catch(() => {});
    await page.waitForTimeout(1200);
    const text = (await page.textContent("body")).replace(/\s+/g, " ");
    const missing = needles.filter((n) => !text.toLowerCase().includes(n.toLowerCase()));
    const blank = text.trim().length < 200;
    const ok = missing.length === 0 && !blank;
    if (!ok) failures++;
    console.log(
      `${ok ? "PASS" : "FAIL"}  ${hash}${blank ? "  [BLANK PAGE]" : ""}${
        missing.length ? "  missing: " + missing.join(", ") : ""
      }`
    );
  }
  if (errors.length) {
    failures += errors.length;
    console.log("PAGE ERRORS:", errors.slice(0, 5).join("\n"));
  } else {
    console.log("PASS  no page errors on any route");
  }
  await browser.close();
  console.log(failures === 0 ? "\nSCHOOL A SURFACE SMOKE TEST: ALL PASS" : `\n${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
})();
