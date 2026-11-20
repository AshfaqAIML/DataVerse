/**
 * Accessibility audit: axe-core across key routes, viewports and themes.
 * Checks WCAG 2.2 AA-relevant rules; serious+critical violations are logged.
 */
const { chromium } = require("playwright");
const axe = require("axe-core");
const fs = require("fs");

const ROUTES = [
  ["home", "#/"],
  ["explore", "#/explore"],
  ["python-lesson", "#/lesson/a-01"],
  ["math-lesson", "#/math/lesson/a-01"],
  ["study", "#/study/cmwpdnkac001qpwbnjb3jq5zm"],
  ["dashboard", "#/dashboard"],
  ["assessments", "#/assessments"],
  ["labs", "#/labs"],
  ["lab-python", "#/lab/python"],
  ["tutor", "#/tutor"],
  ["sql-lab", "#/sql/lab"],
];

(async () => {
  const browser = await chromium.launch();
  const summary = { totalViolations: 0, byRule: {}, byRoute: {} };
  const axeSource = axe.source;

  const run = async (route, hash, vp, dark) => {
    const page = await (await browser.newContext({ viewport: vp })).newPage();
    try {
      await page.goto("http://localhost:3000/" + (vp.width < 500 ? "?m=1" : "?d=1") + hash, { waitUntil: "networkidle", timeout: 45000 });
    } catch {}
    await page.waitForTimeout(2200);
    if (dark) { await page.evaluate(() => document.documentElement.classList.add("dark")); await page.waitForTimeout(400); }
    const results = await page.evaluate(async (src) => {
      // eslint-disable-next-line no-eval
      eval(src);
      const r = await window.axe.run(document, {
        resultTypes: ["violations"],
        rules: { "color-contrast": { enabled: true } },
      });
      return r.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => (n.target || []).join(" ").slice(0, 90) + " :: " + (n.failureSummary || "").split("\n").slice(0, 2).join(" / ").slice(0, 140)),
      }));
    }, axeSource).catch((e) => [{ id: "AXE_ERROR", impact: "error", help: String(e).slice(0, 100), nodes: [] }]);
    const key = `${route}${vp.width}${dark ? "-dark" : ""}`;
    summary.byRoute[key] = results;
    for (const v of results) {
      summary.totalViolations += 1;
      summary.byRule[v.id] = summary.byRule[v.id] || { count: 0, impact: v.impact, help: v.help, sample: v.nodes[0] };
      summary.byRule[v.id].count += 1;
    }
    await page.close();
  };

  for (const [route, hash] of ROUTES) {
    await run(route, hash, { width: 1440, height: 900 }, false);
    await run(route, hash, { width: 390, height: 844 }, false);
  }
  // dark theme on two heavy routes
  await run("python-lesson", "#/lesson/a-01", { width: 1440, height: 900 }, true);
  await run("dashboard", "#/dashboard", { width: 1440, height: 900 }, true);

  fs.writeFileSync("/home/z/my-project/scratch/final-audit/a11y-results.json", JSON.stringify(summary, null, 2));
  console.log("TOTAL violation-rules:", summary.totalViolations);
  for (const [id, v] of Object.entries(summary.byRule)) {
    console.log(`\n[${v.count}x] ${id} (${v.impact}) — ${v.help}`);
    console.log("   sample:", v.sample);
  }
  await browser.close();
})();
