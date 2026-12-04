const { chromium } = require("playwright");
const fs = require("fs");
const ex = JSON.parse(fs.readFileSync(__dirname + "/r31-exercises.json", "utf8")).find(e => e.part === "L");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const t0 = Date.now();
  p.on("console", (m) => console.log(`[+${((Date.now()-t0)/1000).toFixed(1)}s][${m.type()}]`, m.text().slice(0, 200)));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/L", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Exercises/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPL-A1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill(ex.solution);
  await card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first().click();
  try {
    await card.locator('pre:has-text("offsets")').first().waitFor({ timeout: 180000 });
    const out = await card.locator("pre").allInnerTexts();
    console.log("OUTPUT:\n" + out.join("\n---\n").slice(0, 800));
  } catch {
    const out = await card.locator("pre, .text-danger-text").allInnerTexts();
    console.log("NO OUTPUT. Error area:\n" + out.join("\n").slice(0, 900));
  }
  await b.close();
})();
