const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text().slice(0, 300));
  });
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(5000);
  const body = await page.textContent("body");
  console.log("URL:", page.url());
  console.log("body head:", (body || "").slice(0, 600).replace(/\s+/g, " "));
  console.log("has 'Matplotlib Final':", /Matplotlib Final/.test(body || ""));
  console.log("has 'Final exam':", /Final exam/.test(body || ""));
  console.log("has 'not found':", /not found/i.test(body || ""));
  console.log("ERRORS:", errors.length ? errors.join(" | ").slice(0, 900) : "none");
  await page.screenshot({ path: "/tmp/render/mp-r-probe-exam.png" });
  await browser.close();
})();
