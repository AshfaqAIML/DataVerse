const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) console.log("[nav]", f.url().slice(0, 90));
  });

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  // instrument history + hash events before navigating on
  await page.evaluate(() => {
    window.__log = [];
    ["hashchange", "popstate"].forEach((ev) =>
      window.addEventListener(ev, (e) =>
        window.__log.push(`${ev} -> ${location.href.slice(0, 70)}`),
      ),
    );
    const rs = history.replaceState.bind(history);
    history.replaceState = (...a) => {
      window.__log.push(`replaceState -> ${String(a[2]).slice(0, 70)}`);
      return rs(...a);
    };
    const ps = history.pushState.bind(history);
    history.pushState = (...a) => {
      window.__log.push(`pushState -> ${String(a[2]).slice(0, 70)}`);
      return ps(...a);
    };
  });
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(6000);
  const log = await page.evaluate(() => window.__log || []);
  console.log("event log:", JSON.stringify(log, null, 1));
  const url = page.url();
  console.log("final URL:", url);
  const btn = await page.locator('button:has-text("Run this figure")').count();
  console.log("run button count:", btn);
  await browser.close();
})();
