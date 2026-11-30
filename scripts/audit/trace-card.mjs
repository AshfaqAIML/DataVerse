import { chromium } from "playwright";
const browser = await chromium.launch();
for (const [name, hash] of [["graphlab","#/graphlab"],["mathlab","#/mathlab"]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:3000/${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const out = await page.evaluate(() => {
    const vw = window.innerWidth;
    const wide = [...document.querySelectorAll("svg")].filter(s => s.getBoundingClientRect().width > vw - 20);
    return wide.slice(0, 6).map(s => {
      const chain = [];
      let el = s.parentElement;
      for (let i = 0; i < 5 && el; i++, el = el.parentElement) {
        const r = el.getBoundingClientRect();
        chain.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.getAttribute("class") ?? "").slice(0, 70),
          w: Math.round(r.width),
          over: Math.round(r.right - vw),
          scrollX: getComputedStyle(el).overflowX,
        });
      }
      return { svgW: Math.round(s.getBoundingClientRect().width), chain };
    });
  });
  console.log(`\n### ${name}`);
  out.forEach((o, i) => {
    console.log(` svg${i} w=${o.svgW}`);
    o.chain.forEach(c => console.log(`   <${c.tag} w=${c.w} over=${c.over} ovX=${c.scrollX} cls="${c.cls}"`));
  });
  await ctx.close();
}
await browser.close();
