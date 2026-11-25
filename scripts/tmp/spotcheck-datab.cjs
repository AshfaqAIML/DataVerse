const { chromium } = require("playwright");
const fs = require("fs");

const shots = [
  ["data-home", "#/data", 1280, 900],
  ["data-part-b", "#/data/part/b", 1280, 900],
  ["data-lesson-da09", "#/data/lesson/da-09", 1280, 900],
  ["data-lesson-da13", "#/data/lesson/da-13", 1280, 900],
  ["data-lesson-da13-mid", "#/data/lesson/da-13", 1280, 900, true],
  ["data-exercise", "#/data/part/b", 1280, 900],
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

  const report = [];
  for (const [name, hash, w, h, full] of shots) {
    await page.goto("http://localhost:3000/" + hash, { waitUntil: "networkidle", timeout: 90000 }).catch((e) => report.push(name + " NAV-FAIL " + e.message));
    await page.waitForTimeout(1800);
    if (name === "data-exercise") {
      // scroll to the exercises section of the part page
      await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll("h2, h3"));
        const target = headings.find((h) => /exercises/i.test(h.textContent || ""));
        if (target) target.scrollIntoView({ block: "start" });
      });
      await page.waitForTimeout(700);
    }
    if (name === "data-lesson-da13-mid") {
      await page.evaluate(() => window.scrollTo(0, 2600));
      await page.waitForTimeout(500);
    }
    await page.screenshot({ path: `/tmp/render/${name}.png`, fullPage: !!full });
    const text = (await page.textContent("body") || "").slice(0, 4000);
    report.push(`${name}: len=${(await page.textContent("body") || "").length}`);
  }

  // content assertions
  await page.goto("http://localhost:3000/#/data/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  const body = (await page.textContent("body") || "");
  const checks = [
    ["part title", body.includes("Getting Data: Collection, Sources, Structure")],
    ["7 lessons", (body.match(/da-0[7-9]|da-1[0-3]/g) || []).length >= 7],
    ["exercise db-b1", body.includes("Classify five sources")],
    ["assessment", body.includes("Checkpoint") || /Assessment/i.test(body)],
  ];
  for (const [label, okv] of checks) report.push(`check ${label}: ${okv ? "PASS" : "FAIL"}`);

  await page.goto("http://localhost:3000/#/data/lesson/da-09", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  const body9 = (await page.textContent("body") || "");
  const checks9 = [
    ["lesson title", body9.includes("CSV and JSON")],
    ["code output present", body9.includes("bananas, loose")],
    ["quiz present", body9.includes("q1") || body9.includes("knowledge") || /Check/.test(body9)],
  ];
  for (const [label, okv] of checks9) report.push(`check da-09 ${label}: ${okv ? "PASS" : "FAIL"}`);

  // data-collection bridge: school D subject page should link Part B
  await page.goto("http://localhost:3000/#/subject/data-collection", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1800);
  const bodySub = (await page.textContent("body") || "");
  report.push("bridge data-collection -> Part B link: " + (bodySub.includes("#/data/part/B") || bodySub.includes("/data/part/B") ? "PASS" : "CHECK-MANUALLY"));

  console.log(report.join("\n"));
  console.log("PAGE ERRORS:", errors.length ? errors.slice(0, 10).join("\n") : "none");
  await browser.close();
})();
