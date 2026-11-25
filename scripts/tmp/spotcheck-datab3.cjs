const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // Part B: checkpoint + project tabs
  await page.goto("http://localhost:3000/#/data/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1800);
  for (const label of ["Checkpoint", "Project"]) {
    const el = page.locator("text=" + label).first();
    try { await el.click({ timeout: 5000 }); } catch (e) { console.log(label + " tab click failed"); }
    await page.waitForTimeout(1500);
    const body = await page.textContent("body");
    if (label === "Checkpoint") {
      const opts = await page.locator("label, [data-option], input[type=radio], button").count();
      console.log("checkpoint tab: assessment text present:", /Where does every honest analysis begin|Which statement about the four birthplaces/.test(body || "") ? "PASS" : "FAIL");
      await page.screenshot({ path: "/tmp/render/data-checkpoint.png" });
    } else {
      console.log("project tab: dossier present:", (body || "").includes("The Dataset Dossier") ? "PASS" : "FAIL");
      await page.screenshot({ path: "/tmp/render/data-project.png" });
    }
  }
  // quiz on da-09: scroll to bottom (knowledge check card with radio options)
  await page.goto("http://localhost:3000/#/data/lesson/da-09", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById("sec-quiz")?.scrollIntoView());
  await page.waitForTimeout(800);
  const quizBody = await page.textContent("body");
  console.log("quiz question text present:", /hand-rolled parser used line\.split/.test(quizBody || "") ? "PASS" : "FAIL");
  const radios = await page.locator("input[type=radio], [role=radio]").count();
  console.log("quiz radio options:", radios);
  await page.screenshot({ path: "/tmp/render/data-quiz.png" });
  // subject page
  await page.goto("http://localhost:3000/#/subject/data-collection", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2500);
  const sub = await page.textContent("body");
  console.log("subject page mentions course:", (sub || "").includes("Data Analysis: The Complete Course") ? "PASS" : "FAIL");
  console.log("subject page mentions Part B:", /Part B/.test(sub || "") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/data-subject.png" });
  await browser.close();
})();
