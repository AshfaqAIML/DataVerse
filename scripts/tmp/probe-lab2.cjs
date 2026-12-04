const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on("pageerror", e => console.log("[pageerror]", e.message.slice(0, 150)));
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lab", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(5000);
  const body = await p.textContent("body");
  const markers = ["timeseries", "threed", "subplots", "statistics", "scatter", "preset", "Lab"];
  for (const m of markers) console.log(`has "${m}":`, body.includes(m));
  const btns = await p.evaluate(() => [...document.querySelectorAll("button")].map(b => (b.textContent || "").trim()).filter(t => t.length > 2 && t.length < 30).slice(12, 30));
  console.log("buttons (after nav):", JSON.stringify(btns));
  const title = await p.evaluate(() => document.querySelector("h1, h2")?.textContent);
  console.log("first heading:", title);
  await b.close();
})();
