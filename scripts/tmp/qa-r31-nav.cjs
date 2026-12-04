/** Round 31 navigation QA — for each requested part letter:
 *  - part page renders: title, "N lessons · M min", tabs, NOT "Not yet published"
 *  - every lesson page renders: title + objectives + footer nav
 *    (Previous absent only on the course's first lesson; Up next absent
 *    only on the last) + "Mark this lesson complete" control
 *  Usage: node scripts/tmp/qa-r31-nav.cjs a b c   (against :3100 standalone)
 */
const { chromium } = require("playwright");
const letters = process.argv.slice(2).map((s) => s.toUpperCase()).filter((s) => /^[A-R]$/.test(s));
if (!letters.length) { console.error("usage: qa-r31-nav.cjs a b c"); process.exit(1); }

const BASE = "http://127.0.0.1:3100/";
let pass = 0, fail = 0;
const failures = [];
function ok(name, cond) {
  if (cond) { pass++; }
  else { fail++; failures.push(name); console.log("FAIL:", name); }
}

async function go(page, hash, pattern, timeout = 45000) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.goto(BASE + hash, { waitUntil: "domcontentloaded", timeout: 60000 });
    } catch { await new Promise((r) => setTimeout(r, 4000)); continue; }
    try {
      await page.waitForFunction((p) => new RegExp(p).test(document.body.textContent || ""), pattern, { timeout });
      return true;
    } catch { /* fall through to reload */ }
    try {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
    } catch { await new Promise((r) => setTimeout(r, 4000)); continue; }
    try {
      await page.waitForFunction((p) => new RegExp(p).test(document.body.textContent || ""), pattern, { timeout });
      return true;
    } catch { /* retry */ }
  }
  return false;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 200)); });

  // syllabus facts for cross-checking (fetched from the app's own data via a bun dump is
  // unnecessary — the static audit already proved registry==syllabus; here we assert against
  // the running app's rendering).
  const partFacts = {
    A: ["First Light: Seeing Data", 4], B: ["The Core Chart Calls", 4], C: ["Customizing Figures and Axes", 6],
    D: ["Colour, Colormaps and Accessibility", 4], E: ["Multiple Plots and Layouts", 4], F: ["Statistical Visualization", 5],
    G: ["Annotations and Information Design", 5], H: ["Advanced Plot Types", 5], I: ["Images and Colormapped Data", 4],
    J: ["Matplotlib with NumPy and Pandas", 5], K: ["Time-Series Visualization", 5], L: ["3D Visualization", 4],
    M: ["Animation", 3], N: ["Interactive Matplotlib", 3], O: ["Professional Design and Publication", 4],
    P: ["Performance and Advanced Techniques", 4], Q: ["Testing and Professional Workflows", 4], R: ["The Capstone: Publication Day", 5],
  };
  const lessonSlugs = {
    A: ["mp-01","mp-02","mp-03","mp-04"], B: ["mp-05","mp-06","mp-07","mp-08"],
    C: ["mp-09","mp-10","mp-11","mp-12","mp-13","mp-14"], D: ["mp-15","mp-16","mp-17","mp-18"],
    E: ["mp-19","mp-20","mp-21","mp-22"], F: ["mp-23","mp-24","mp-25","mp-26","mp-27"],
    G: ["mp-28","mp-29","mp-30","mp-31","mp-32"], H: ["mp-33","mp-34","mp-35","mp-36","mp-37"],
    I: ["mp-38","mp-39","mp-40","mp-41"], J: ["mp-42","mp-43","mp-44","mp-45","mp-46"],
    K: ["mp-47","mp-48","mp-49","mp-50","mp-51"], L: ["mp-52","mp-53","mp-54","mp-55"],
    M: ["mp-56","mp-57","mp-58"], N: ["mp-59","mp-60","mp-61"],
    O: ["mp-62","mp-63","mp-64","mp-65"], P: ["mp-66","mp-67","mp-68","mp-69"],
    Q: ["mp-70","mp-71","mp-72","mp-73"], R: ["mp-74","mp-75","mp-76","mp-77","mp-78"],
  };

  for (const L of letters) {
    const [title, nLessons] = partFacts[L];
    // 1. part page
    const rendered = await go(page, `#/matplotlib/part/${L}`, title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const body = await page.textContent("body");
    ok(`part ${L} page renders`, rendered && (body || "").includes(title));
    ok(`part ${L} shows ${nLessons} lessons count`, new RegExp(`${nLessons} lessons`).test(body || ""));
    ok(`part ${L} not "Not yet published"`, !/Not yet published/.test(body || ""));
    for (const t of ["Exercises", "Assessment", "Mini project"]) {
      ok(`part ${L} has ${t} tab`, (body || "").includes(t));
    }

    // 2. each lesson of this part
    for (const slug of lessonSlugs[L]) {
      const is = parseInt(slug.slice(3), 10);
      const first = is === 1, last = is === 78;
      const done = await go(page, `#/matplotlib/lesson/${slug}`, "Mark this lesson complete|Completed — click to undo");
      const b = await page.textContent("body");
      ok(`${slug} lesson renders (footer present)`, done);
      ok(`${slug} shows "What you will learn"`, /What you will learn/.test(b || ""));
      ok(`${slug} shows knowledge check section`, /Knowledge check|Check your understanding/.test(b || ""));
      const hasPrev = /Previous/.test(b || "");
      const hasNext = /Up next/.test(b || "");
      ok(`${slug} Previous ${first ? "absent (first lesson)" : "present"}`, first ? !hasPrev : hasPrev);
      ok(`${slug} Up next ${last ? "absent (last lesson)" : "present"}`, last ? !hasNext : hasNext);
    }
  }

  console.log(`\nnav QA (${letters.join("")}): ${pass} pass / ${fail} fail`);
  console.log("page/console errors:", errors.length ? errors.slice(0, 6).join(" | ") : "none");
  await browser.close();
  process.exit(fail > 0 ? 1 : 0);
})();
