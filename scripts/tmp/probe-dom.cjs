const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/D", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Assessment/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.locator("button", { hasText: "Assessment" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const out = [];
    // find the submit button and walk up
    const btns = [...document.querySelectorAll("button")].filter(b => /Submit assessment/.test(b.textContent || ""));
    if (btns.length) {
      let el = btns[0];
      for (let i = 0; i < 3; i++) { el = el.parentElement; if (!el) break; out.push("up" + i + ": " + el.tagName + "." + (el.className || "").toString().slice(0, 60)); }
    }
    // question cards: divs with rounded-xl that contain option buttons
    const cards = [...document.querySelectorAll("div.rounded-xl")].filter(d => d.querySelectorAll("button").length >= 3);
    out.push("question-like cards: " + cards.length);
    if (cards[0]) {
      out.push("card0 class: " + cards[0].className.toString().slice(0, 80));
      out.push("card0 parent class: " + (cards[0].parentElement.className || "").toString().slice(0, 80));
      out.push("card0 buttons: " + cards[0].querySelectorAll("button").length);
    }
    return out;
  });
  info.forEach(l => console.log(l));
  await b.close();
})();
