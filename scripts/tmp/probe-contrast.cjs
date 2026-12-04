const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lesson/mp-75", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Building the Analysis Dashboard/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.waitForTimeout(2000);
  const results = await p.evaluate(() => {
    function lum(c) {
      const m = c.match(/(\d+(?:\.\d+)?)/g);
      if (!m) return null;
      const [r, g, b] = m.slice(0, 3).map(Number).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function ratio(fg, bg) {
      const l1 = lum(fg), l2 = lum(bg);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }
    const out = [];
    for (const p of [...document.querySelectorAll("p")].slice(0, 8)) {
      const st = getComputedStyle(p);
      let el = p, bg = "rgba(0, 0, 0, 0)";
      while (el && (bg === "rgba(0, 0, 0, 0)" || bg.includes("0, 0, 0, 0"))) { bg = getComputedStyle(el).backgroundColor; el = el.parentElement; }
      out.push({
        text: (p.textContent || "").slice(0, 50),
        color: st.color, bg,
        fontSize: st.fontSize, weight: st.fontWeight,
        ratio: Math.round(ratio(st.color, bg) * 10) / 10,
      });
    }
    return out;
  });
  results.forEach(r => console.log(`${r.ratio}:1  ${r.fontSize}/${r.weight}  ${r.color} on ${r.bg}  "${r.text.slice(0, 40)}"`));
  await b.close();
})();
