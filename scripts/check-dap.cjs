const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
  await page.goto("http://localhost:3000/#/dap", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1000);
  const r = await page.evaluate(() => {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const b = el.getBoundingClientRect();
      if (b.width > 0 && b.right > vw + 1) {
        let p = el.parentElement, scrollable = false;
        while (p && p !== document.body) {
          if (getComputedStyle(p).overflowX !== "visible") { scrollable = true; break; }
          p = p.parentElement;
        }
        if (scrollable) continue;
        out.push({ tag: el.tagName.toLowerCase(), cls: (el.className||"").toString().slice(0,60), right: Math.round(b.right) });
      }
    }
    return { overflow: de.scrollWidth - de.clientWidth, out: out.slice(0,5) };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
