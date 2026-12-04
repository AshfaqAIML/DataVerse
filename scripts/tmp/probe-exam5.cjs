const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 400)));

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector('button:has-text("Run this figure")', { timeout: 90000 });
  await page.waitForTimeout(1000);
  await page.locator('button:has-text("Run this figure")').first().click();
  await page.waitForFunction(
    () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
    null, { timeout: 180000 },
  );
  console.log("demo finished; navigating to exam");
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(5000);

  const state = await page.evaluate(() => {
    const t = document.body.textContent || "";
    const main = document.querySelector("main") || document.querySelector("#__next") || document.body;
    return {
      hash: window.location.hash,
      loadingCourse: t.includes("Loading the course"),
      hasExam: t.includes("Matplotlib Final"),
      hasLesson: t.includes("Building the Analysis Dashboard"),
      hasCurriculum: t.includes("The curriculum"),
      mainText: (main.textContent || "").replace(/\s+/g, " ").slice(0, 500),
    };
  });
  console.log(JSON.stringify(state, null, 2));
  await page.screenshot({ path: "/tmp/render/mp-r-probe5.png" });
  await browser.close();
})();
