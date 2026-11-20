import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

// warm up the two routes first
await page.goto(`${BASE}/#/visuals/gradient`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(4000);
let before = await page.textContent("figure");
await page.mouse.move(760, 500); await page.mouse.down();
await page.mouse.move(900, 420, { steps: 10 }); await page.mouse.up();
await page.waitForTimeout(400);
let after = await page.textContent("figure");
console.log("GRADIENT_DRAG_WORKS:", before !== after);

await page.goto(`${BASE}/#/visuals`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(3000);
await page.fill('input[aria-label="Search the visual library"]', "threshold");
await page.waitForTimeout(600);
console.log("SEARCH_THRESHOLD_CARDS:", await page.locator("button.dv-card-topline").count());
await page.fill('input[aria-label="Search the visual library"]', "gradient");
await page.waitForTimeout(600);
console.log("SEARCH_GRADIENT_CARDS:", await page.locator("button.dv-card-topline").count());
await page.screenshot({ path: "scratch/vl-search.png" });

await page.goto(`${BASE}/#/visuals/histogram`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
console.log("FOCUSED_NEXT_NAV:", await page.locator("text=Next").count() > 0);

// nav entry from Resources menu exists?
await page.goto(`${BASE}/#/labs`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
console.log("LABS_CROSS_LINK:", await page.locator("text=The Visual Library").count() > 0);
await browser.close();
