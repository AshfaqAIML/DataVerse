const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 300)));

  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-75", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator("button", { hasText: "Run this figure" }).first().click();
  await page.waitForFunction(
    () => /assembled: 4 panels \| 8032 orders summarized/.test(document.body.textContent || ""),
    null, { timeout: 150000 },
  );
  await page.goto("http://localhost:3000/#/matplotlib/exam", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(4000);

  const state = await page.evaluate(() => {
    const t = document.body.textContent || "";
    return {
      loading: t.includes("Loading the course"),
      exam: t.includes("Matplotlib Final"),
      navExam: !!document.querySelector('a[href="#/matplotlib/exam"], button[class*="exam"]'),
      mainHTML: (document.querySelector("main")?.innerHTML || "").slice(0, 300),
      mainLen: (document.querySelector("main")?.innerHTML || "").length,
      bodyClasses: document.body.className,
    };
  });
  console.log(JSON.stringify(state, null, 2));

  // try clicking the course-home breadcrumb link if present
  const clicked = await page.evaluate(() => {
    const el = Array.from(document.querySelectorAll("button, a")).find((b) =>
      (b.textContent || "").includes("Back to the course"),
    );
    if (el) { el.click(); return "clicked back-to-course"; }
    return "not found";
  });
  console.log("click attempt:", clicked);
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => (document.body.textContent || "").slice(0, 200));
  console.log("body after click:", after.replace(/\s+/g, " "));
  await page.screenshot({ path: "/tmp/render/mp-r-probe4.png" });
  await browser.close();
})();
