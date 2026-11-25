const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // part page -> exercises tab
  await page.goto("http://localhost:3000/#/data/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1800);
  const tab = page.locator("button, [role=tab]", { hasText: "Exercises" }).first();
  await tab.click();
  await page.waitForTimeout(1200);
  let body = (await page.textContent("body") || "");
  console.log("exercises tab: db-b1 visible:", body.includes("Classify five sources") ? "PASS" : "FAIL");
  console.log("exercises tab: db-a4 visible:", body.includes("Snapshots and hashes") ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/data-exercises-tab.png" });

  // checkpoint tab
  const chk = page.locator("button, [role=tab]", { hasText: "Checkpoint" }).first();
  await chk.click();
  await page.waitForTimeout(1200);
  body = (await page.textContent("body") || "");
  console.log("checkpoint tab: 8 questions render:", (body.match(/da-as-\d|Question/g) || []).length >= 8 ? "PASS" : "FAIL");
  await page.screenshot({ path: "/tmp/render/data-checkpoint-tab.png" });

  // project tab
  const proj = page.locator("button, [role=tab]", { hasText: "Project" }).first();
  if (await proj.count()) { await proj.click(); await page.waitForTimeout(1000); }
  body = (await page.textContent("body") || "");
  console.log("project tab: dossier present:", body.includes("The Dataset Dossier") ? "PASS" : "FAIL");

  // lesson quiz + playground
  await page.goto("http://localhost:3000/#/data/lesson/da-09", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  body = (await page.textContent("body") || "");
  console.log("da-09 knowledge check present:", body.includes("Knowledge check") ? "PASS" : "FAIL");
  console.log("da-09 quiz question count:", (body.match(/Q\d|Question \d/g) || []).length);
  const terms = body.includes("quoting") && body.includes("delimiter");
  console.log("da-09 terms render:", terms ? "PASS" : "FAIL");

  // subject bridge
  await page.goto("http://localhost:3000/#/subject/data-collection", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2500);
  body = (await page.textContent("body") || "");
  console.log("subject data-collection mentions course Part B:", /Part B/.test(body) ? "PASS" : "FAIL");
  const href = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a"));
    const l = links.find((a) => (a.getAttribute("href") || "").includes("/data/part/B"));
    return l ? l.getAttribute("href") : null;
  });
  console.log("bridge href:", href);

  console.log("PAGE ERRORS:", errors.length ? errors.join(" | ").slice(0, 500) : "none");
  await browser.close();
})();
