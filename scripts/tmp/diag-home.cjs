const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(8000);
  const body = await page.textContent("body");
  const text = (body || "").replace(/\s+/g, " ");
  console.log("BODY LEN:", text.length);
  const m = text.match(/.{70}(?:\d+\s*(?:of|\/)\s*\d+|published lessons|Matplotlib|Testing and Professional).{70}/g);
  console.log("MATCHES:", m ? m.slice(0, 10).join("\n---\n") : "none");
  await page.screenshot({ path: "/tmp/render/mp-q-home-diag.png" });
  await browser.close();
})();
