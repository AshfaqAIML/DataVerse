const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const reqs = [];
  p.on("request", (r) => { const u = r.url(); if (!u.startsWith("data:")) reqs.push(u.slice(0, 130)); });
  p.on("requestfailed", (r) => console.log("[REQFAIL]", r.url().slice(0, 130), r.failure()?.errorText));
  p.on("console", (m) => { if (m.type() !== "log" || /engine|Engine|pyodide|Pyodide/.test(m.text())) console.log("[console]", m.type(), m.text().slice(0, 180)); });
  p.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 250)));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/A", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => /Exercises/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPA-B1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill("print('ENGINETEST_MARKER_42')");
  const runBtn = card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first();
  console.log("run button label before click:", await runBtn.textContent());
  const t0 = Date.now();
  await runBtn.click();
  try {
    await card.locator("pre:has-text('ENGINETEST_MARKER_42')").waitFor({ timeout: 300000 });
    console.log("RUN COMPLETED in", ((Date.now() - t0) / 1000).toFixed(1), "s");
  } catch {
    console.log("RUN DID NOT COMPLETE in 300s");
    console.log("run button label now:", await runBtn.textContent());
    const out = await card.textContent();
    console.log("card tail:", JSON.stringify((out || "").slice(-300)));
  }
  console.log("total network requests:", reqs.length);
  reqs.filter(u => /pyodide|wasm|\.whl|matplotlib|numpy|pandas/i.test(u)).slice(0, 15).forEach(r => console.log("  ENG:", r));
  await b.close();
})();
