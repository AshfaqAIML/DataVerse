const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lesson/mp-16", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForFunction(() => /Colormaps: Sequential, Diverging, Qualitative/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  const info = await p.evaluate(() => ({
    canvases: document.querySelectorAll("canvas").length,
    svgs: document.querySelectorAll("svg").length,
    // PlotViz blocks: look for interactive containers
    buttons: document.querySelectorAll("button").length,
    ranges: document.querySelectorAll('input[type="range"]').length,
    dataViz: document.querySelectorAll("[data-viz]").length,
  }));
  console.log("mp-16 page:", JSON.stringify(info));
  // what does the lab page look like?
  await p.goto("http://127.0.0.1:3100/#/matplotlib/lab", { waitUntil: "domcontentloaded", timeout: 60000 });
  await p.waitForTimeout(3000);
  const lab = await p.evaluate(() => ({
    text: (document.body.textContent || "").slice(0, 300),
    buttons: [...document.querySelectorAll("button")].map(b => (b.textContent || "").trim()).filter(Boolean).slice(0, 12),
    textareas: document.querySelectorAll("textarea").length,
  }));
  console.log("lab text:", lab.text.replace(/\s+/g, " ").slice(0, 220));
  console.log("lab buttons:", JSON.stringify(lab.buttons));
  console.log("lab textareas:", lab.textareas);
  await b.close();
})();
