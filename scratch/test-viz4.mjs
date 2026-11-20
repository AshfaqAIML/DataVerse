import { chromium } from "playwright";
import { appendFileSync } from "fs";
const log = (m) => { console.log(m); appendFileSync("scratch/viz-test2.log", m + "\n"); };
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(30000);
try {
  await page.goto(`${BASE}/#/visuals/gradient`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(6000);
  // the draggable point is the single <g style="cursor: grab"> in the figure svg
  const handle = page.locator('figure svg g[style*="grab"]').first();
  log("handles found: " + (await page.locator('figure svg g[style*="grab"]').count()));
  const box = await handle.boundingBox();
  log("handle at: " + JSON.stringify(box));
  const before = await page.locator("figure").textContent();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 220, box.y - 120, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const after = await page.locator("figure").textContent();
  log("GRADIENT_DRAG_WORKS: " + (before !== after));
  await page.screenshot({ path: "scratch/vl-gradient-dragged.png" });
} catch (e) { log("ERR: " + e.message.slice(0, 160)); }
await browser.close();
log("DONE");
