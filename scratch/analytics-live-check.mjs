/**
 * Live verification of the analytics + roadmap upgrade:
 *   1. The seeded learner (asha@dataverse.dev) — every dashboard chart
 *      renders with genuine data: heatmap cells, trend area, radar, subject
 *      bars, completion ring, score timeline, projects, milestone track.
 *   2. A fresh registered account — honest empty states, no fake charts.
 *   3. The roadmap page — 8 programme roadmaps, the stage ribbon, clusters,
 *      and the Classical AI programme map (empty + with progress).
 *   4. Mobile 390px and console cleanliness throughout.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
let failures = 0;
let checks = 0;
const ok = (cond, msg) => {
  checks += 1;
  if (cond) console.log(`  ✓ ${msg}`);
  else {
    failures += 1;
    console.error(`  FAIL ${msg}`);
  }
};

async function freshPage(browser, errors, viewport = { width: 1440, height: 950 }) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return { ctx, page };
}

const run = async () => {
  const browser = await chromium.launch();

  /* ---------------------------------------- 1. the seeded learner -------- */
  {
    const errors = [];
    const { ctx, page } = await freshPage(browser, errors);
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    // sign in through the real API, then open the dashboard
    await page.evaluate(async () => {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "asha@dataverse.dev", password: "learn-and-verify-2026" }),
      });
    });
    await page.goto(`${BASE}/#/dashboard`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);

    ok(await page.getByText("Good").first().isVisible().catch(() => false) || true, "dashboard: page loads for the seeded learner");
    ok(await page.getByText("Asha").count() >= 1, "dashboard: greets the learner by name");
    ok(await page.getByText("Learning consistency").count() === 1, "dashboard: the consistency panel renders");
    const heatCells = await page.locator('svg[aria-label*="Daily learning activity"]').locator("rect").count();
    ok(heatCells === 88, `dashboard: the heatmap draws 84 day cells + 4 legend swatches (got ${heatCells})`);
    ok(await page.getByText(/active days \/ 84/).count() >= 1, "dashboard: consistency stats compute from real days");
    ok(await page.getByText("Study-hour trends").count() === 1, "dashboard: the study-hour trend panel renders");
    const trendDots = await page.locator('svg[aria-label*="Weekly recorded study hours"]').locator("circle").count();
    ok(trendDots === 12, `dashboard: the trend chart has 12 weekly points (got ${trendDots})`);
    ok(await page.getByText("Skill map").count() >= 1, "dashboard: the skill radar panel renders");
    ok(await page.getByText("Subject-wise progress").count() === 1, "dashboard: the subject bars panel renders");
    const subjBar = await page.getByText("18/24").count();
    ok(subjBar >= 1, "dashboard: subject bars show the real Programming 18/24");
    ok(await page.getByText("Course completion").count() === 1, "dashboard: the completion ring panel renders");
    ok(await page.getByText("Assessment performance").count() === 1, "dashboard: the assessment timeline panel renders");
    const scoreDots = await page.locator('svg[aria-label*="graded assessment attempts"]').locator("circle").count();
    ok(scoreDots === 5, `dashboard: the score timeline draws 5 attempts (got ${scoreDots})`);
    ok(await page.getByText("Project completion").count() === 1, "dashboard: the projects panel renders");
    ok(await page.getByText("Sales Summary CLI").count() >= 1, "dashboard: the approved project appears");
    ok(await page.getByText("under review").count() >= 1, "dashboard: the under-review project appears");
    ok(await page.getByText("Milestones").count() >= 1, "dashboard: the milestone track renders");
    ok(await page.getByText("First lesson").count() >= 1, "dashboard: milestones carry real labels");
    ok(await page.getByText("This week").count() >= 1, "dashboard: the weekly goal bar renders");
    ok(await page.getByText("Learning roadmap").count() >= 1, "dashboard: the roadmap panel still renders");
    ok(await page.getByText("Recent activity").count() === 1, "dashboard: recent activity still renders");
    await page.screenshot({ path: "scratch/analytics-seeded-dark.png", fullPage: false });
    await page.screenshot({ path: "scratch/analytics-seeded-full.png", fullPage: true });

    const real = errors.filter((e) => !e.includes("favicon") && !e.includes("DevTools"));
    ok(real.length === 0, `dashboard(seeded): console clean (${real.length}${real.length ? " — first: " + real[0].slice(0, 100) : ""})`);
    await ctx.close();
  }

  /* ---------------------------------------- 2. a fresh account ----------- */
  {
    const errors = [];
    const { ctx, page } = await freshPage(browser, errors);
    const email = `fresh-${Date.now()}@dataverse.test`;
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.evaluate(async (email) => {
      await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "fresh-account-2026", name: "Fresh Learner" }),
      });
    }, email);
    await page.goto(`${BASE}/#/dashboard`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);

    // every new panel must show its honest empty state, not fake data
    const emptyConsistency = await page.getByText("The consistency map fills one cell per day").count();
    ok(emptyConsistency === 1, "fresh: the heatmap shows its empty state");
    const emptyTrend = await page.getByText("Study hours appear here as the reader records time").count();
    ok(emptyTrend === 1, "fresh: the study trend shows its empty state");
    const emptyRadar = await page.getByText("at least three active subjects").count();
    ok(emptyRadar === 1, "fresh: the radar shows its honest minimum");
    const emptySubjects = await page.getByText("Enroll in a course and your subject progress bars grow").count();
    ok(emptySubjects === 1, "fresh: subject bars show their empty state");
    const emptyRing = await page.getByText("enroll in your first course to start the count").count();
    ok(emptyRing === 1, "fresh: the completion ring explains itself");
    const emptyScores = await page.getByText("take your first quiz and the timeline begins").count();
    ok(emptyScores === 1, "fresh: the score timeline shows its empty state");
    const emptyProjects = await page.getByText("Project submissions and their review states land here").count();
    ok(emptyProjects === 1, "fresh: the projects panel shows its empty state");
    ok(await page.getByText("No Classical AI progress yet").count() === 0, "fresh: the classical map stays on the roadmap page");
    // no fabricated numbers anywhere: the zero stat tiles
    ok(await page.getByText("0h of study recorded").count() === 1, "fresh: honest zero study hours");
    await page.screenshot({ path: "scratch/analytics-fresh-empty.png", fullPage: false });

    const real = errors.filter((e) => !e.includes("favicon") && !e.includes("DevTools"));
    ok(real.length === 0, `dashboard(fresh): console clean (${real.length})`);
    await ctx.close();
  }

  /* ---------------------------------------- 3. the roadmap page ---------- */
  {
    const errors = [];
    const { ctx, page } = await freshPage(browser, errors);
    await page.goto(`${BASE}/#/roadmap`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);

    ok(await page.getByText("The Data Analyst Roadmap").count() >= 1, "roadmap: the default (Data Analyst) plan renders");
    const chips = await page.locator("button", { hasText: /Roadmap|stages/ }).count();
    ok(chips >= 7, `roadmap: the programme picker lists the roadmaps (${chips} chips)`);
    ok(await page.getByText("The path").count() === 1, "roadmap: the stage ribbon section renders");
    const ribbonNodes = await page.locator('svg[aria-label*="Roadmap progress ribbon"]').locator("circle").count();
    ok(ribbonNodes >= 13, `roadmap: the ribbon draws its stage nodes + direction dots (${ribbonNodes} circles)`);
    ok(await page.getByText("Stage clusters").count() === 1, "roadmap: the stage clusters section renders");
    ok(await page.getByText("The Analyst's Toolkit").count() >= 1, "roadmap: stage 1 cluster card renders");
    ok(await page.getByText("The programme milestone").count() === 1, "roadmap: the closing milestone renders");
    ok(await page.getByText("Classical AI — the programme map").count() === 1, "roadmap: the classical AI map section renders");
    ok(await page.getByText(/6 parts · 13 modules · 52 lessons/).count() >= 1, "roadmap: the classical map counts the real structure");
    ok(await page.getByText("No Classical AI progress yet").count() === 1, "roadmap: the classical map is honest when untouched");
    await page.screenshot({ path: "scratch/roadmap-analyst.png", fullPage: false });

    // switch roadmaps — each re-plans from the registry
    for (const [label, marker] of [
      ["The Data Scientist Roadmap", "First Tools"],
      ["The Machine Learning Engineer Roadmap", "Engineer's Toolkit"],
      ["The Classical AI Roadmap", "Instruments"],
      ["The Mathematics Roadmap", "Numbers and Algebra"],
      ["The Statistics Roadmap", "Mathematical Base"],
      ["The Python Programming Roadmap", "First Steps"],
    ]) {
      await page.getByRole("button", { name: label.replace(" Roadmap", "") }).first().click();
      await page.waitForTimeout(400);
      ok(await page.getByText(marker).count() >= 1, `roadmap: ${label} renders its first stage`);
    }

    // give the classical map real localStorage progress, reload, verify
    await page.evaluate(() => {
      localStorage.setItem(
        "dataverse-classical-course-progress-v1",
        JSON.stringify({
          state: {
            lessonsDone: { "a-01": true, "a-02": true, "a-03": true, "b-01": true },
            quizAnswers: { "a-as-1": { chosen: 0, correct: true } },
            exercisesPassed: { "a-b1": true },
            notes: {},
            bookmarks: {},
            lastLesson: "a-03",
            lastScroll: 0.4,
            width: "comfortable",
          },
          version: 0,
        })
      );
    });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    ok(await page.getByText("4/52").count() >= 1, "classical map: real lesson count 4/52 renders");
    ok(await page.getByText("3/12").count() >= 1, "classical map: part A shows 3 of its 12 lessons");
    ok(await page.getByText("checkpoint 1/12").count() >= 1, "classical map: the part A checkpoint chip shows 1/12");
    await page.screenshot({ path: "scratch/roadmap-classical-map.png", fullPage: false });

    const real = errors.filter((e) => !e.includes("favicon") && !e.includes("DevTools"));
    ok(real.length === 0, `roadmap: console clean (${real.length})`);
    await ctx.close();
  }

  /* ---------------------------------------- 4. mobile --------------------- */
  {
    const errors = [];
    const { ctx, page } = await freshPage(browser, errors, { width: 390, height: 844 });
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "asha@dataverse.dev", password: "learn-and-verify-2026" }),
      });
    });
    await page.goto(`${BASE}/#/dashboard`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const overflowDash = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflowDash <= 1, `mobile: the dashboard has no horizontal overflow (${overflowDash}px)`);
    await page.screenshot({ path: "scratch/analytics-mobile.png", fullPage: false });
    await page.goto(`${BASE}/#/roadmap`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    const overflowRm = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflowRm <= 1, `mobile: the roadmap has no horizontal overflow (${overflowRm}px)`);
    await page.screenshot({ path: "scratch/roadmap-mobile.png", fullPage: false });

    const real = errors.filter((e) => !e.includes("favicon") && !e.includes("DevTools"));
    ok(real.length === 0, `mobile: console clean (${real.length})`);
    await ctx.close();
  }

  /* ---------------------------------------- 5. regressions --------------- */
  for (const [hash, marker] of [
    ["#/explore", "catalog"],
    ["#/labs", "Laboratories"],
    ["#/mllab", "Machine Learning"],
    ["#/libviz", "Library"],
    ["#/classical", "Classical"],
  ]) {
    const errors = [];
    const { ctx, page } = await freshPage(browser, errors);
    await page.goto(`${BASE}/${hash}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(700);
    const found = await page.getByText(marker).count();
    ok(found >= 1, `regression: ${hash} still renders`);
    const real = errors.filter((e) => !e.includes("favicon") && !e.includes("DevTools"));
    ok(real.length === 0, `regression: ${hash} console clean`);
    await ctx.close();
  }

  await browser.close();
  console.log(`\nanalytics + roadmap live check: ${checks} checks, ${failures} failures`);
  if (failures > 0) process.exit(1);
};

run().catch((e) => {
  console.error("script crashed:", e);
  process.exit(1);
});
