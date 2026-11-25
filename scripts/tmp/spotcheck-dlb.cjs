const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // part page
  await page.goto("http://localhost:3000/#/dl/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2000);
  let body = await page.textContent("body");
  console.log("part title:", (body || "").includes("Backpropagation: The Chain Rule at Scale") ? "PASS" : "FAIL");
  const lessons = (body || "").match(/dl-0[7-9]|dl-1[0-2]/g) || [];
  console.log("6 lesson refs:", lessons.length >= 6 ? "PASS" : "FAIL(" + lessons.length + ")");
  await page.screenshot({ path: "/tmp/render/dl-part-b.png" });

  // exercises tab
  const tabs = page.locator("button", { hasText: /^Exercises$/ });
  for (let i = 0; i < await tabs.count(); i++) {
    const t = tabs.nth(i);
    if (await t.isVisible()) { await t.click(); break; }
  }
  await page.waitForTimeout(1200);
  body = await page.textContent("body");
  console.log("exercise dl-bb1 visible:", (body || "").includes("The local-gradient table") ? "PASS" : "FAIL");
  console.log("exercise dl-ba4 visible:", (body || "").includes("The instrument: stats and a clip") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/dl-exercises.png" });

  // checkpoint tab
  const chk = page.locator("button", { hasText: /^Checkpoint$/ });
  for (let i = 0; i < await chk.count(); i++) {
    const t = chk.nth(i);
    if (await t.isVisible()) { await t.click(); break; }
  }
  await page.waitForTimeout(1200);
  body = await page.textContent("body");
  console.log("assessment q present:", /What does the local gradient of a node depend on/.test(body || "") ? "PASS" : "FAIL");

  // project tab
  const proj = page.locator("button", { hasText: /^Project$/ });
  for (let i = 0; i < await proj.count(); i++) {
    const t = proj.nth(i);
    if (await t.isVisible()) { await t.click(); break; }
  }
  await page.waitForTimeout(1200);
  body = await page.textContent("body");
  console.log("project present:", (body || "").includes("A Tiny Autograd Engine") ? "PASS" : "FAIL");

  // lesson dl-09 with the backprop demo
  await page.goto("http://localhost:3000/#/dl/lesson/dl-09", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2000);
  body = await page.textContent("body");
  console.log("dl-09 title:", (body || "").includes("The Backward Pass, Operation by Operation") ? "PASS" : "FAIL");
  console.log("dl-09 code output:", (body || "").includes("0.6935") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/dl-lesson-09.png" });

  // THE INTERACTIVE STEPPER: scroll to the demo and step through
  const stepBtn = page.locator("button", { hasText: /Step backward/ }).first();
  if (await stepBtn.count()) {
    await stepBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await stepBtn.click(); await page.waitForTimeout(400);
    await stepBtn.click().catch(() => {}); await page.waitForTimeout(400);
    body = await page.textContent("body");
    const step1 = /node L/.test(body || "");
    const cancellation = /cancellation|ŷ−y/i.test(body || "");
    console.log("stepper step cards render:", step1 ? "PASS" : "FAIL");
    console.log("stepper table/cancellation content:", cancellation ? "PASS" : "CHECK");
    // reveal all and check the update preview
    const revealAll = page.locator("button", { hasText: /Reveal all/ }).first();
    if (await revealAll.count()) { await revealAll.click(); await page.waitForTimeout(800); }
    body = await page.textContent("body");
    console.log("update preview appears:", /The walk is complete|loss:/.test(body || "") ? "PASS" : "FAIL");
    await page.screenshot({ path: "/tmp/render/dl-stepper.png" });
  } else {
    console.log("STEPPER NOT FOUND — demo did not render");
  }

  // subject bridge navigation
  await page.goto("http://localhost:3000/#/subject/backpropagation", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2500);
  const btn = page.locator("button", { hasText: /interactive course/ }).first();
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(2000);
    const hash = await page.evaluate(() => location.hash);
    const b2 = await page.textContent("body");
    console.log("subject -> part navigation:", /#\/dl\/part\/B/i.test(hash) ? "PASS" : "FAIL(" + hash + ")");
    console.log("landed on Part B:", (b2 || "").includes("Backpropagation") ? "PASS" : "FAIL");
  } else {
    console.log("bridge button NOT FOUND");
  }

  console.log("PAGE ERRORS:", errors.length ? errors.slice(0, 8).join(" | ").slice(0, 600) : "none");
  await browser.close();
})();
