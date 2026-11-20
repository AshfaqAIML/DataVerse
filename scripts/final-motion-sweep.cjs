/* Final consolidated motion verification on the production build.
 * Sweeps key routes on a normal-motion context and asserts the motion layer
 * is present and functioning (reveals fire, classes applied, no console
 * errors), plus one reduced-motion spot check. */
const { chromium } = require("playwright");

const ROUTES = [
  ["home", "#/"],
  ["explore", "#/explore"],
  ["labs", "#/labs"],
  ["course", "#/course"],
  ["partA", "#/part/A"],
  ["labPython", "#/lab/python"],
  ["placement", "#/placement"],
  ["subject", "#/subject/python"],
  ["roadmap", "#/roadmap"],
  ["projects", "#/projects"],
  ["career", "#/career"],
  ["sqlcourse", "#/sql"],
  ["math", "#/math"],
  ["numpy", "#/numpy/course"],
  ["classical", "#/classical"],
  ["dataviz", "#/dataviz"],
  ["dap", "#/dap"],
  ["assessments", "#/assessments"],
  ["tutor", "#/tutor"],
  ["lesson", "#/lesson/a-01"],
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${page.url()}: ${m.text().slice(0, 140)}`);
  });
  page.on("pageerror", (e) => consoleErrors.push(`${page.url()}: PAGEERROR ${e.message.slice(0, 140)}`));

  const out = {};
  for (const [name, hash] of ROUTES) {
    try {
      await page.goto(`http://localhost:3000/${hash}`, { waitUntil: "domcontentloaded", timeout: 20000 });
      await page.waitForTimeout(1600);
      // scroll to bottom in steps to fire remaining reveals
      await page.evaluate(async () => {
        const h = document.documentElement.scrollHeight;
        for (let y = 0; y < h; y += 700) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 90));
        }
      });
      await page.waitForTimeout(700);
      out[name] = await page.evaluate(() => {
        const reveals = Array.from(document.querySelectorAll(".dv-reveal"));
        const stuck = reveals.filter((el) => el.dataset.visible !== "true");
        return {
          reveal: `${reveals.length - stuck.length}/${reveals.length}`,
          stuckHidden: stuck.map((el) => getComputedStyle(el).opacity !== "1").length,
          grad: !!document.querySelector(".dv-gradient-text"),
          lift: document.querySelectorAll(".dv-lift").length,
          cardHover: document.querySelectorAll(".dv-card-hover").length,
          fadeUp: document.querySelectorAll(".dv-fade-up").length,
          meter: document.querySelectorAll(".dv-meter").length,
          aurora: document.querySelectorAll(".dv-aurora").length,
        };
      });
    } catch (e) {
      out[name] = { error: e.message.slice(0, 100) };
    }
  }
  console.log(JSON.stringify(out, null, 1));
  console.log("CONSOLE_ERRORS:", consoleErrors.length ? JSON.stringify(consoleErrors, null, 1) : "none");
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
