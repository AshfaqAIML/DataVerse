const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // 1. Subject page -> click "Start the interactive course" -> should land on #/data/part/b
  await page.goto("http://localhost:3000/#/subject/data-collection", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2500);
  const btn = page.locator("button", { hasText: "interactive course" }).first();
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(1800);
    const hash = await page.evaluate(() => location.hash);
    const body = await page.textContent("body");
    console.log("subject -> course navigation:", hash === "#/data/part/b" ? "PASS" : "FAIL (" + hash + ")");
    console.log("landed on Part B page:", (body || "").includes("Getting Data") ? "PASS" : "FAIL");
  } else {
    console.log("interactive course button NOT FOUND");
  }

  // 2. Project tab via the tab strip (button onClick setTab)
  await page.goto("http://localhost:3000/#/data/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1800);
  const tabs = page.locator("button", { hasText: /^Project$/ });
  const n = await tabs.count();
  let clicked = false;
  for (let i = 0; i < n; i++) {
    const t = tabs.nth(i);
    if (await t.isVisible()) { await t.click(); clicked = true; break; }
  }
  await page.waitForTimeout(1500);
  const body = await page.textContent("body");
  console.log("project tab clicked:", clicked, "— dossier present:", (body || "").includes("The Dataset Dossier") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/data-project2.png" });

  // 3. Exercise check flow visual: exercises tab screenshot
  const extab = page.locator("button", { hasText: /^Exercises$/ });
  for (let i = 0; i < await extab.count(); i++) {
    const t = extab.nth(i);
    if (await t.isVisible()) { await t.click(); break; }
  }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "/tmp/render/data-exercises2.png" });
  console.log("done");
  await browser.close();
})();
