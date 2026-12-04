const { chromium } = require("playwright");
const fs = require("fs");
const ex = JSON.parse(fs.readFileSync(__dirname + "/r31-exercises.json", "utf8")).find(e => e.part === "L");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const t0 = Date.now();
  p.on("console", (m) => console.log(`[+${((Date.now()-t0)/1000).toFixed(1)}s][${m.type()}]`, m.text().slice(0, 180)));
  p.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 250)));
  p.on("requestfailed", (r) => console.log("[REQFAIL]", r.url().slice(0, 120), r.failure()?.errorText));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/L", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Exercises/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPL-A1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill(ex.solution);
  const runBtn = card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
  console.log("button before click:", await runBtn.textContent());
  await runBtn.click();
  for (let i = 0; i < 24; i++) {
    await p.waitForTimeout(10000);
    const btnText = await runBtn.textContent().catch(() => "(gone)");
    const pres = await card.locator("pre").allInnerTexts().catch(() => []);
    console.log(`[+${((Date.now()-t0)/1000).toFixed(0)}s] btn="${btnText}" pres=${pres.length} tail="${(pres[pres.length-1] || "").slice(-80).replace(/\n/g, "|")}"`);
    if ((pres[pres.length-1] || "").includes("draw order")) { console.log("DONE at", ((Date.now()-t0)/1000).toFixed(1), "s"); break; }
  }
  await b.close();
})();
