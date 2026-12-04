const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const t0 = Date.now();
  p.on("console", (m) => console.log(`[+${((Date.now()-t0)/1000).toFixed(1)}s][${m.type()}]`, m.text().slice(0, 160)));
  p.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 200)));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/A", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Exercises/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPA-B1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill("import matplotlib\nmatplotlib.use('agg')\nimport matplotlib.pyplot as plt\nprint('ENGINE_MARKER_OK')");
  const runBtn = card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
  console.log("button:", await runBtn.textContent());
  await runBtn.click();
  for (let i = 0; i < 30; i++) {
    await p.waitForTimeout(10000);
    const btnText = await runBtn.textContent().catch(() => "(gone)");
    const outArea = await card.locator("pre").allInnerTexts().catch(() => []);
    const last = outArea[outArea.length - 1] || "";
    console.log(`[+${((Date.now()-t0)/1000).toFixed(0)}s] btn="${btnText}" outLen=${outArea.length} last="${last.slice(0, 60).replace(/\n/g, " | ")}"`);
    if (last.includes("ENGINE_MARKER_OK")) { console.log("SUCCESS at", ((Date.now()-t0)/1000).toFixed(1), "s"); break; }
  }
  await b.close();
})();
