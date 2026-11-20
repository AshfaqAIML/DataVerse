const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
  await page.goto("http://localhost:3000/#/dap", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(1000);
  const r = await page.evaluate(() => {
    const btn = document.querySelector("button.dv-card-hover");
    const grid = btn?.parentElement;
    const page = document.querySelector("main") ?? document.body;
    const badge = btn?.querySelector("span.rounded-full, [class*='rounded-full']");
    const rect = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), right: Math.round(b.right), cls: (el.className||"").toString().slice(0,70) }; };
    // find all offenders
    const vw = 320;
    const all = [];
    for (const el of document.querySelectorAll("body *")) {
      const b = el.getBoundingClientRect();
      if (b.width > 0 && b.right > vw + 1) all.push(`${el.tagName.toLowerCase()} ${(el.className||"").toString().slice(0,50)} r=${Math.round(b.right)}`);
    }
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      grid: rect(grid),
      gridChildren: grid ? Array.from(grid.children).slice(0,3).map(rect) : null,
      mainWidth: Math.round(page.getBoundingClientRect().width),
      badge: rect(badge),
      offenderCount: all.length,
      first: all.slice(0, 12),
    };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
