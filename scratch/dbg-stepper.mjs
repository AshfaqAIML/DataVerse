import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
for (const lab of ["expert", "bayes", "fuzzy"]) {
  await page.goto(`http://localhost:3000/#/classical/lab/${lab}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  const texts = await page.locator("span.font-mono").allTextContents();
  console.log(lab, "→", JSON.stringify(texts.filter(t => t.includes("/")).slice(0, 5)));
}
await browser.close();
