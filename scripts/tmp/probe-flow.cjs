const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  // mimic: mp-63 first
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lesson/mp-63", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Raster versus Vector Output/.test(document.body.textContent || ""), null, { timeout: 60000 });
  const run63 = p.locator("button", { hasText: /^Run this figure$/ }).first();
  await run63.click();
  try { await p.locator("text=Rendered by your browser").first().waitFor({ timeout: 300000 }); console.log("mp-63 demo rendered"); } catch { console.log("mp-63 demo FAILED"); }
  // now navigate to mp-42 like the runtime script does
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lesson/mp-42", { waitUntil: "domcontentloaded", timeout: 60000 });
  try {
    await p.waitForFunction(() => /Plotting Series and DataFrames/.test(document.body.textContent || ""), null, { timeout: 45000 });
    console.log("mp-42 pattern matched");
  } catch { console.log("mp-42 pattern NOT matched"); }
  await p.waitForTimeout(2000);
  const btn = p.locator("button", { hasText: /^Run this figure$/ }).first();
  console.log("button count:", await p.locator("button", { hasText: /^Run this figure$/ }).count());
  try {
    await btn.click({ timeout: 20000 });
    console.log("CLICK OK");
  } catch (e) {
    console.log("CLICK FAIL:", e.message.split("\n")[0]);
    // where is the button? is it visible?
    console.log("visible:", await btn.isVisible().catch(() => "?"), "enabled:", await btn.isEnabled().catch(() => "?"));
    const box = await btn.boundingBox().catch(() => null);
    console.log("bounding box:", box ? `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)}` : "null");
  }
  await b.close();
})();
