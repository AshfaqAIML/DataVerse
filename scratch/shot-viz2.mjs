import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const shot = async (hash, name, dark = false) => {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1100);
  if (dark) {
    await page.evaluate(() => localStorage.setItem("theme", "dark"));
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1100);
  } else {
    await page.evaluate(() => localStorage.setItem("theme", "light"));
  }
  await page.screenshot({ path: `scratch/${name}.png` });
  console.log("shot", name);
};
await shot("visuals/matrix-multiply", "vl-mmul");
await shot("visuals/optimization", "vl-opt");
await shot("visuals/regression", "vl-reg");
await shot("visuals/decision-boundaries", "vl-knn");
// interactions on the gradient page
await page.goto(`${BASE}/#/visuals/gradient`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
const before = await page.textContent("figure");
await page.mouse.move(760, 500); await page.mouse.down();
await page.mouse.move(900, 420, { steps: 10 }); await page.mouse.up();
await page.waitForTimeout(300);
const after = await page.textContent("figure");
console.log("GRADIENT_DRAG_WORKS:", before !== after);
// search
await page.goto(`${BASE}/#/visuals`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(700);
await page.fill('input[aria-label="Search the visual library"]', "threshold");
await page.waitForTimeout(400);
console.log("SEARCH_THRESHOLD_CARDS:", await page.locator("button.dv-card-topline").count());
await page.fill('input[aria-label="Search the visual library"]', "gradient");
await page.waitForTimeout(400);
console.log("SEARCH_GRADIENT_CARDS:", await page.locator("button.dv-card-topline").count());
// prev/next nav on a focused page
await page.goto(`${BASE}/#/visuals/histogram`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(700);
const hasNext = await page.getByText("Next", { exact: false }).count();
console.log("FOCUSED_HAS_NEXT_NAV:", hasNext > 0);
await browser.close();
