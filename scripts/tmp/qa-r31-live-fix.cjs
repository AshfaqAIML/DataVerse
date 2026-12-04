/** Final end-to-end proof: grade the FIXED exercise on the LIVE deployment. */
const { chromium } = require("playwright");
const fs = require("fs");
const ex = JSON.parse(fs.readFileSync(__dirname + "/r31-fixed-exercises.json", "utf8")).find(e => e.id === "mpa-i1");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("https://data-verse-azure.vercel.app/#/matplotlib/part/A", { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.waitForFunction(() => /First Light: Seeing Data/.test(document.body.textContent || ""), null, { timeout: 90000 });
  await p.locator("button", { hasText: "Exercises" }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const card = p.locator('div.rounded-xl:has(span.font-mono:text-is("MPA-I1"))').first();
  const editor = card.locator('textarea[aria-label="Python code editor"]').first();
  await editor.fill(ex.solution);
  await card.locator("button", { hasText: /^(Load engine & run|Run)$/ }).first().click();
  let graded = false;
  try {
    await card.locator("pre:has-text(\"heights: [1021, 912, 634, 498]\")").first().waitFor({ timeout: 300000 });
    await card.locator("button", { hasText: /^Check$/ }).first().click();
    await card.locator("text=Output matches — solved!").waitFor({ timeout: 60000 });
    graded = true;
  } catch {}
  await p.waitForTimeout(1500);
  const cardText = await card.textContent();
  const badge = /solved/.test(cardText || "") ? 1 : 0;
  console.log("LIVE mpa-i1 correct solution grades:", graded ? "PASS" : "FAIL", "| solved badge:", badge > 0);
  console.log("page errors:", errors.length ? errors.join(" | ") : "none");
  await b.close();
  process.exit(graded && badge > 0 ? 0 : 1);
})();
