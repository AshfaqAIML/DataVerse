import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();

async function shot(hash, file, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport ?? { width: 1440, height: 950 }, colorScheme: opts.dark === false ? "light" : "dark" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  if (opts.login) {
    await page.evaluate(async () => {
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "asha@dataverse.dev", password: "learn-and-verify-2026" }),
      });
    });
  }
  await page.goto(`${BASE}/${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(opts.wait ?? 1400);
  if (opts.scroll) {
    await page.evaluate((y) => window.scrollTo(0, y), opts.scroll);
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: `scratch/ana-${file}.png`, fullPage: opts.full ?? false });
  console.log(`shot ${file}`);
  await ctx.close();
}

// seeded dashboard — hero + analytics bands
await shot("#/dashboard", "dash-top-dark", { login: true });
await shot("#/dashboard", "dash-mid-dark", { login: true, scroll: 1200 });
await shot("#/dashboard", "dash-mid2-dark", { login: true, scroll: 2400 });
await shot("#/dashboard", "dash-light", { login: true, dark: false, scroll: 600 });
await shot("#/dashboard", "dash-full-dark", { login: true, full: true });

// fresh account empty states
const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 } });
const page = await ctx.newPage();
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.evaluate(async () => {
  await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `empty-${Date.now()}@dataverse.test`, password: "fresh-account-2026", name: "Empty Learner" }),
  });
});
await page.goto(`${BASE}/#/dashboard`, { waitUntil: "networkidle" });
await page.waitForTimeout(1400);
await page.screenshot({ path: "scratch/ana-empty-dark.png" });
console.log("shot empty-dark");
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(300);
await page.screenshot({ path: "scratch/ana-empty-mid-dark.png" });
console.log("shot empty-mid");
await ctx.close();

// roadmap: analyst (default) + classical map with progress
await shot("#/roadmap", "roadmap-top-dark", { wait: 1100 });
await shot("#/roadmap", "roadmap-clusters-dark", { scroll: 700, wait: 900 });
await shot("#/roadmap", "roadmap-light", { dark: false, scroll: 400, wait: 900 });
// classical map with real localStorage progress
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#/roadmap`, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem("dataverse-classical-course-progress-v1", JSON.stringify({
      state: {
        lessonsDone: { "a-01": true, "a-02": true, "a-03": true, "a-04": true, "b-01": true, "b-02": true, "c-01": true },
        quizAnswers: { "a-as-1": { chosen: 0, correct: true }, "a-as-2": { chosen: 1, correct: false }, "b-as-1": { chosen: 0, correct: true } },
        exercisesPassed: { "a-b1": true, "a-b2": true, "b-i1": true },
        notes: {}, bookmarks: {}, lastLesson: "c-01", lastScroll: 0.5, width: "comfortable",
      },
      version: 0,
    }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const y = await page.evaluate(() => {
    const el = document.getElementById("classical-map");
    return el ? el.getBoundingClientRect().top + window.scrollY - 80 : 2600;
  });
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "scratch/ana-classical-map.png" });
  console.log("shot classical-map");
  await ctx.close();
}
// mobile
await shot("#/dashboard", "dash-mobile", { login: true, viewport: { width: 390, height: 844 }, scroll: 700 });
await shot("#/roadmap", "roadmap-mobile-full", { viewport: { width: 390, height: 844 }, scroll: 500, wait: 900 });

await browser.close();
console.log("done");
