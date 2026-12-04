const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(3000);
  let body = await page.textContent("body");
  const counts = (body || "").match(/\d+\s*(?:of|\/)\s*\d+\s*(?:lessons|published)?/gi) || [];
  console.log("HOME counts found:", counts.slice(0, 12));
  console.log("HOME has 'matplotlib':", (body || "").includes("atplotlib"));
  const i = (body || "").indexOf("Matplotlib");
  console.log("HOME around Matplotlib:", (body || "").slice(i, i + 300).replace(/\s+/g, " "));

  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(3000);
  body = await page.textContent("body");
  console.log("\nTOC 'Part P':", (body || "").includes("Part P"));
  console.log("TOC 'Part O':", (body || "").includes("Part O"));
  const j = (body || "").indexOf("Large Datasets");
  console.log("TOC around Large Datasets:", j >= 0 ? (body || "").slice(j - 120, j + 120).replace(/\s+/g, " ") : "NOT FOUND");
  console.log("TOC 'Performance and Advanced':", (body || "").includes("Performance and Advanced"));

  await page.goto("http://localhost:3000/#/matplotlib/part/P", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2000);
  const asBtns = page.locator("button", { hasText: "Assessment" });
  for (let i2 = 0; i2 < await asBtns.count(); i2++) {
    const b = asBtns.nth(i2);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("\nASSESS 'plot is slow':", /plot is slow/i.test(body || ""));
  const k = (body || "").search(/plot is slow/i);
  console.log("ASSESS around it:", k >= 0 ? (body || "").slice(k - 100, k + 150).replace(/\s+/g, " ") : "NOT FOUND");
  await browser.close();
})();
