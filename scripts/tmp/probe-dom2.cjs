const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/D", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Assessment/.test(document.body.textContent || ""), null, { timeout: 60000 });
  // find ALL buttons containing 'Assessment'
  const btns = p.locator("button", { hasText: "Assessment" });
  const n = await btns.count();
  console.log("buttons containing 'Assessment':", n);
  for (let i = 0; i < Math.min(n, 5); i++) {
    const t = await btns.nth(i).textContent();
    const vis = await btns.nth(i).isVisible();
    const dis = await btns.nth(i).isDisabled().catch(() => "n/a");
    console.log(`  [${i}] text="${(t || "").trim().slice(0, 40)}" visible=${vis} disabled=${dis}`);
  }
  // click the first VISIBLE one
  const vis = btns.filter({ visible: true });
  if (await vis.count()) {
    await vis.first().click();
    await p.waitForTimeout(2000);
    const body = await p.textContent("body");
    console.log("after click, has 'answered':", /answered/.test(body || ""));
    console.log("after click, has 'mpd-as-1'... body contains '0/8':", /0\/8/.test(body || ""));
    const cards = await p.evaluate(() => [...document.querySelectorAll("div.rounded-xl")].filter(d => d.querySelectorAll("button").length >= 3).length);
    console.log("question-like cards after click:", cards);
    const submit = await p.locator("button", { hasText: "Submit" }).count();
    console.log("submit buttons:", submit);
  }
  await b.close();
})();
