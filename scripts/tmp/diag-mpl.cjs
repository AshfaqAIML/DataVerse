const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(8000);
  const text = ((await page.textContent("body")) || "").replace(/\s+/g, " ");
  const m = text.match(/.{80}(?:\d+\s*(?:of|\/)\s*\d+|Part Q|Part R).{80}/g);
  console.log("MATCHES:", m ? m.slice(0, 10).join("\n---\n") : "none");
  await page.screenshot({ path: "/tmp/render/mp-q-mplhome-diag.png" });
  await browser.close();
})();
