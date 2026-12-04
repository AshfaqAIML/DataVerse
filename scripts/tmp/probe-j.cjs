const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:3100/#/matplotlib/part/J", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(6000);
  const body = await p.textContent("body");
  const title = "NumPy and Pandas Integration";
  console.log("includes title:", (body || "").includes(title));
  const i = (body || "").indexOf("NumPy and Pandas");
  console.log("context:", JSON.stringify((body || "").slice(Math.max(0, i - 60), i + 80)));
  await b.close();
})();
