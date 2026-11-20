import { chromium } from "playwright";
import { appendFileSync } from "fs";
const log = (m) => { console.log(m); appendFileSync("scratch/viz-test.log", m + "\n"); };
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(30000);
try {
  log("t0 goto gradient");
  await page.goto(`${BASE}/#/visuals/gradient`, { waitUntil: "domcontentloaded", timeout: 60000 });
  log("t1 loaded, waiting boot");
  await page.waitForTimeout(6000);
  const before = await page.textContent("figure");
  await page.mouse.move(760, 500); await page.mouse.down();
  await page.mouse.move(900, 420, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(500);
  const after = await page.textContent("figure");
  log("GRADIENT_DRAG_WORKS: " + (before !== after));
} catch (e) { log("gradient ERR: " + e.message.slice(0, 120)); }
try {
  log("t2 goto hub");
  await page.goto(`${BASE}/#/visuals`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);
  await page.fill('input[aria-label="Search the visual library"]', "threshold");
  await page.waitForTimeout(700);
  log("SEARCH_THRESHOLD_CARDS: " + (await page.locator("button.dv-card-topline").count()));
  await page.fill('input[aria-label="Search the visual library"]', "gradient");
  await page.waitForTimeout(700);
  log("SEARCH_GRADIENT_CARDS: " + (await page.locator("button.dv-card-topline").count()));
} catch (e) { log("search ERR: " + e.message.slice(0, 120)); }
try {
  await page.goto(`${BASE}/#/visuals/histogram`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  log("FOCUSED_NEXT_NAV: " + ((await page.locator("text=Next").count()) > 0));
  await page.goto(`${BASE}/#/labs`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  log("LABS_CROSS_LINK: " + ((await page.locator("text=The Visual Library").count()) > 0));
} catch (e) { log("nav ERR: " + e.message.slice(0, 120)); }
await browser.close();
log("DONE");
