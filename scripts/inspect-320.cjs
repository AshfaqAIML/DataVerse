const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
  await page.goto("http://localhost:3000/#/math/lesson/a-01", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const b = el.getBoundingClientRect();
      if (b.width > 0 && b.right > vw + 1) {
        // does a scrollable ancestor contain it?
        let p = el.parentElement, scrollable = false;
        while (p && p !== document.body) {
          const s = getComputedStyle(p);
          if (s.overflowX !== "visible") { scrollable = true; break; }
          p = p.parentElement;
        }
        if (scrollable) continue;
        const cls = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || "").toString();
        out.push({ tag: el.tagName.toLowerCase(), cls: cls.slice(0, 80), right: Math.round(b.right), text: (el.textContent || "").slice(0, 60) });
      }
    }
    return out.slice(0, 10);
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
