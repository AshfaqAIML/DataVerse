const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const reqs = [];
  p.on("request", (r) => { if (r.url().includes("pyodide") || r.url().includes("wasm") || r.url().includes("whl")) reqs.push(r.url().slice(0, 110)); });
  p.on("console", (m) => console.log("[console]", m.type(), m.text().slice(0, 150)));
  p.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 200)));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/A", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => /Exercises/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPA-B1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill("print(2+2)");
  const t0 = Date.now();
  await card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first().click();
  try {
    await card.locator("text=4").first().waitFor({ timeout: 300000 });
    console.log("RUN OK in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  } catch {
    console.log("RUN TIMEOUT after 300s");
  }
  console.log("engine-related requests:", reqs.length);
  reqs.slice(0, 12).forEach((r) => console.log("  ", r));
  await b.close();
})();
