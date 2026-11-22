/**
 * Visual check of the new A1/A2 final-exam surfaces.
 * Shots: python home (exam card), python exam, sql home (exam card),
 * sql exam — desktop width, top of page.
 * Run: node scripts/audit/exam-shots.cjs
 */
const { chromium } = require("playwright");

const shots = [
  ["py-exam-top", "#/course/exam", 1440, 900],
  ["py-exam-q", "#/course/exam", 1440, 900, async (p) => {
    await p.evaluate(() => window.scrollTo(0, 700));
    await p.waitForTimeout(300);
  }],
  ["sql-exam-top", "#/sql/exam", 1440, 900],
  ["py-home-examcard", "#/course", 1440, 900, async (p) => {
    await p.evaluate(() => {
      const els = Array.from(document.querySelectorAll("h2"));
      const target = els.find((e) => e.textContent.includes("end-of-subject"));
      if (target) target.scrollIntoView({ block: "center" });
    });
    await p.waitForTimeout(400);
  }],
  ["sql-home-examcard", "#/sql", 1440, 900, async (p) => {
    await p.evaluate(() => {
      const els = Array.from(document.querySelectorAll("h2"));
      const target = els.find((e) => e.textContent.includes("end-of-subject"));
      if (target) target.scrollIntoView({ block: "center" });
    });
    await p.waitForTimeout(400);
  }],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const [name, hash, w, h, action] of shots) {
    await page.setViewportSize({ width: w, height: h });
    await page
      .goto("http://localhost:3000/" + hash, { waitUntil: "networkidle", timeout: 90000 })
      .catch(() => {});
    await page.waitForTimeout(1800);
    if (action) await action(page);
    await page.screenshot({ path: `scratch/exam-shots/${name}.png` });
    console.log("shot", name);
  }
  await browser.close();
})();
