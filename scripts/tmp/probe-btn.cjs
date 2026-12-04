const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lesson/mp-42", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Plotting Series and DataFrames/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  const btns = await p.evaluate(() => [...document.querySelectorAll("button")].map(b => JSON.stringify((b.textContent || "").trim())).filter(t => /run/i.test(t)));
  console.log("run-like buttons:", btns.slice(0, 6).join(" | "));
  const exact = await p.locator("button", { hasText: /^Run this figure$/ }).count();
  console.log("exact 'Run this figure' count:", exact);
  const any = await p.locator("button", { hasText: "Run this figure" }).count();
  console.log("contains 'Run this figure' count:", any);
  await b.close();
})();
