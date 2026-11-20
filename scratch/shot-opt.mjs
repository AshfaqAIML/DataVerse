import { chromium } from "playwright";
import { appendFileSync } from "fs";
const log = (m) => { console.log(m); appendFileSync("scratch/viz-opt.log", m + "\n"); };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(40000);
await page.goto("http://localhost:3000/#/visuals/optimization", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(5000);
await page.screenshot({ path: "scratch/vlf-opt2.png", fullPage: true });
log("shot vlf-opt2");
// try a high learning rate to check divergence handling
await page.locator("text=Rosenbrock banana").click();
await page.waitForTimeout(800);
await page.screenshot({ path: "scratch/vlf-opt3.png", fullPage: true });
log("shot vlf-opt3 (rosenbrock)");
await browser.close();
log("DONE");
