/** Round 28 browser QA — Part P in the real dev-server browser. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // 1. Home — the honest published count (69 of 78)
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  let body = await page.textContent("body");
  console.log("home 69/78 count:", /69\s*(?:of|\/)\s*78/.test(body || "") ? "PASS" : "FAIL");
  console.log("home mentions Part P title:", (body || "").includes("Performance and Advanced Techniques") ? "PASS" : "FAIL");

  // 2. Course TOC — Part P entry listed
  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("toc lists Part P:", /Part P/i.test(body || "") && /Large Datasets and Downsampling/.test(body || "") ? "PASS" : "FAIL");

  // 3. Part P page — four lessons + exercises + assessment + project
  await page.goto("http://localhost:3000/#/matplotlib/part/P", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  for (const t of ["Large Datasets and Downsampling", "Rasterization and Collections", "Backends and Headless Rendering", "Figure Lifecycle and Artist Management"]) {
    console.log(`lesson "${t}":`, (body || "").includes(t) ? "PASS" : "FAIL");
  }
  await page.screenshot({ path: "/tmp/render/mp-part-p.png" });

  // exercises tab
  const btns = page.locator("button", { hasText: "Exercises" });
  for (let i = 0; i < await btns.count(); i++) {
    const b = btns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("exercise mpp-b1:", (body || "").includes("Decimate, then tell the truth about the spike") ? "PASS" : "FAIL");
  console.log("exercise mpp-a4:", (body || "").includes("The coolroom report, end to end") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-part-p-exercises.png" });

  // assessment tab
  const asBtns = page.locator("button", { hasText: "Assessment" });
  for (let i = 0; i < await asBtns.count(); i++) {
    const b = asBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("assessment q1:", (body || "").includes("our plot is slow, so the dataset must be large") ? "PASS" : "FAIL");
  console.log("assessment q8:", (body || "").includes("matplotlib leaks memory") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-part-p-assessment.png" });

  // project tab
  const prBtns = page.locator("button", { hasText: "Mini project" });
  for (let i = 0; i < await prBtns.count(); i++) {
    const b = prBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("project title:", (body || "").includes("The Scale-Certified Monitoring Service") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-part-p-project.png" });

  // 4. Lesson mp-69 — content + PlotDoc cards render
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-69", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("mp-69 renders:", (body || "").includes("Figure Lifecycle and Artist Management") ? "PASS" : "FAIL");
  console.log("mp-69 get_fignums card:", (body || "").includes("plt.get_fignums") ? "PASS" : "FAIL");
  console.log("mp-69 Figure.clear card:", /Figure\.clear/.test(body || "") ? "PASS" : "FAIL");
  console.log("mp-69 set_autoscalex_on card:", /set_autoscalex_on/i.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-lesson-69.png" });

  // 5. Lesson mp-66 — first lesson renders
  await page.goto("http://localhost:3000/#/matplotlib/lesson/mp-66", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  console.log("mp-66 renders:", (body || "").includes("Large Datasets and Downsampling") ? "PASS" : "FAIL");

  console.log("PAGE ERRORS:", errors.length ? errors.join(" | ").slice(0, 500) : "none");
  await browser.close();
})();
