const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  await page.goto("http://localhost:3000/#/dl/part/b", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(2000);

  for (const label of ["Exercises", "Assessment", "Mini project"]) {
    const btns = page.locator("button", { hasText: label });
    let clicked = false;
    for (let i = 0; i < await btns.count(); i++) {
      const t = btns.nth(i);
      if (await t.isVisible()) { await t.click(); clicked = true; break; }
    }
    await page.waitForTimeout(1400);
    const body = await page.textContent("body");
    if (label === "Exercises") {
      console.log("exercise dl-bb1:", (body || "").includes("The local-gradient table") ? "PASS" : "FAIL");
      console.log("exercise dl-ba4:", (body || "").includes("The instrument: stats and a clip") ? "PASS" : "FAIL");
      await page.screenshot({ path: "/tmp/render/dl-exercises2.png" });
    } else if (label === "Assessment") {
      console.log("assessment q1:", /What does the local gradient of a node depend on/.test(body || "") ? "PASS" : "FAIL");
      await page.screenshot({ path: "/tmp/render/dl-assessment.png" });
    } else {
      console.log("project present:", (body || "").includes("A Tiny Autograd Engine") ? "PASS" : "FAIL");
      await page.screenshot({ path: "/tmp/render/dl-project.png" });
    }
  }
  console.log("PAGE ERRORS:", errors.length ? errors.join(" | ").slice(0, 400) : "none");
  await browser.close();
})();
