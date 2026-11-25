import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
let stuck = 0, okc = 0;
for (let i = 0; i < 16; i++) {
  const page = await context.newPage();
  await page.goto(`${BASE}/#/libviz/pandas/pandas-aggregations`, { waitUntil: "domcontentloaded" });
  const found = await page.waitForFunction(
    () => document.body.innerText.includes("Aggregations") || document.body.innerText.includes("THE DATA-SCIENCE INSTITUTION"),
    { timeout: 9000, pollInterval: 250 },
  ).then(() => true).catch(() => false);
  const text = found ? await page.locator("body").innerText() : "";
  if (found && text.includes("Aggregations")) okc++;
  else stuck++;
  await page.close();
}
console.log(`deep-link boot: ok=${okc} stuck-on-home=${stuck} / 16`);
await browser.close();
