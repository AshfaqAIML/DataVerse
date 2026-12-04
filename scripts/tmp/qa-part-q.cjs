/** Round 29 browser QA — Part Q in the real dev-server browser.
 * Covers: home count, TOC, part page (lessons/exercises/assessment/project),
 * all four lesson pages with their PlotDoc cards, dark theme, mobile
 * viewport, and zero page errors. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: "light",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // 1. Academy home — features the mpl course; the honest count lives on
  //    the course home (checked next). Here: the catalogue entry renders.
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForFunction(() => /Matplotlib: The Complete Course/.test(document.body.textContent || ""), null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  let body = await page.textContent("body");
  console.log("home catalogue lists the mpl course:", (body || "").includes("Matplotlib: The Complete Course") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-q-home.png" });

  // 1b. MPL course home — the honest published count (73 of 78)
  await page.goto("http://localhost:3000/#/matplotlib", { waitUntil: "networkidle", timeout: 120000 });
  try {
    await page.waitForFunction(() => /published lessons/.test(document.body.textContent || ""), null, { timeout: 90000 });
  } catch {
    await page.reload({ waitUntil: "networkidle", timeout: 120000 });
    await page.waitForFunction(() => /published lessons/.test(document.body.textContent || ""), null, { timeout: 90000 });
  }
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  console.log("mpl home hero count 0 of 73:", /0 of 73 published lessons/.test(body || "") ? "PASS" : "FAIL");
  console.log("toc summary 73 of 78 published:", /73 of 78 lessons published/.test(body || "") ? "PASS" : "FAIL");
  console.log("toc lists Part Q:", /Q\s*Testing and Professional Workflows/.test(body || "") && /4 lessons · 140 min/.test(body || "") ? "PASS" : "FAIL");
  console.log("toc honest about Part R:", /R\s*The Capstone: Publication Day/.test(body || "") && /Not yet published/.test(body || "") && /5 lessons planned/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-q-mpl-home.png" });

  // 3. Part Q page — four lessons + exercises + assessment + project
  await page.goto("http://localhost:3000/#/matplotlib/part/Q", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(2500);
  body = await page.textContent("body");
  for (const t of ["Reusable Plotting Functions", "Automated Plot Testing", "Reproducibility and Notebooks", "The End-to-End Workflow"]) {
    console.log(`lesson "${t}":`, (body || "").includes(t) ? "PASS" : "FAIL");
  }
  await page.screenshot({ path: "/tmp/render/mp-q-part.png" });

  // exercises tab
  const btns = page.locator("button", { hasText: "Exercises" });
  for (let i = 0; i < await btns.count(); i++) {
    const b = btns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("exercise mpq-b1:", (body || "").includes("Extract the function, prove the contract") ? "PASS" : "FAIL");
  console.log("exercise mpq-a4:", (body || "").includes("The gated mini-pipeline, certified") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-q-exercises.png" });

  // assessment tab
  const asBtns = page.locator("button", { hasText: "Assessment" });
  for (let i = 0; i < await asBtns.count(); i++) {
    const b = asBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("assessment q1:", /ax=grid\[3\]/.test(body || "") ? "PASS" : "FAIL");
  console.log("assessment q8:", /byte-reproducible|certifies that the exported artifact/.test(body || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-q-assessment.png" });

  // project tab
  const prBtns = page.locator("button", { hasText: "Mini project" });
  for (let i = 0; i < await prBtns.count(); i++) {
    const b = prBtns.nth(i);
    if (await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForTimeout(1500);
  body = await page.textContent("body");
  console.log("project title:", (body || "").includes("The Certified Chart Library") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/mp-q-project.png" });

  // 4. All four lesson pages — content + their PlotDoc cards render
  const lessonChecks = [
    ["mp-70", "Reusable Plotting Functions", "get_legend_handles_labels"],
    ["mp-71", "Automated Plot Testing", "np.testing.assert_allclose"],
    ["mp-72", "Reproducibility and Notebooks", "default_rng"],
    ["mp-73", "The End-to-End Workflow", "FigureCanvasBase.draw"],
  ];
  for (const [slug, title, card] of lessonChecks) {
    await page.goto(`http://localhost:3000/#/matplotlib/lesson/${slug}`, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForTimeout(2500);
    body = await page.textContent("body");
    console.log(`${slug} renders:`, (body || "").includes(title) ? "PASS" : "FAIL");
    console.log(`${slug} card (${card}):`, (body || "").includes(card) ? "PASS" : "FAIL");
  }
  await page.screenshot({ path: "/tmp/render/mp-q-lesson-70.png" });

  // 5. Dark theme — the part page under prefers-color-scheme: dark
  const darkPage = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: "dark",
  });
  darkPage.on("pageerror", (e) => errors.push("dark pageerror: " + e.message));
  await darkPage.goto("http://localhost:3000/#/matplotlib/part/Q", { waitUntil: "networkidle", timeout: 120000 });
  await darkPage.waitForTimeout(2500);
  const darkClass = await darkPage.evaluate(() => document.documentElement.className);
  console.log("dark theme applied:", darkClass.includes("dark") ? "PASS" : "FAIL");
  const darkBody = await darkPage.textContent("body");
  console.log("dark part page renders lessons:", (darkBody || "").includes("Automated Plot Testing") ? "PASS" : "FAIL");
  await darkPage.screenshot({ path: "/tmp/render/mp-q-dark.png" });

  // 6. Mobile viewport — lesson page renders, no blank page
  const mobPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    colorScheme: "light",
  });
  mobPage.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  await mobPage.goto("http://localhost:3000/#/matplotlib/lesson/mp-71", { waitUntil: "networkidle", timeout: 120000 });
  await mobPage.waitForTimeout(2500);
  const mobBody = await mobPage.textContent("body");
  console.log("mobile mp-71 renders:", (mobBody || "").includes("Automated Plot Testing") ? "PASS" : "FAIL");
  const hasScroll = await mobPage.evaluate(() => document.body.scrollHeight > 800);
  console.log("mobile page has full content height:", hasScroll ? "PASS" : "FAIL");
  await mobPage.screenshot({ path: "/tmp/render/mp-q-mobile.png" });

  console.log("PAGE ERRORS:", errors.length ? errors.join(" | ").slice(0, 500) : "none");
  await browser.close();
})();
