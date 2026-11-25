import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
let page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 200)));
const urls = [
  "numpy/numpy-arrays-1d", "numpy/numpy-arrays-2d", "numpy/numpy-arrays-3d",
  "numpy/numpy-shapes", "numpy/numpy-dims", "numpy/numpy-indexing",
];
for (const u of urls) {
  await page.goto(`${BASE}/#/libviz/${u}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(650);
}
// i=6 -> recycle
await page.close();
page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR2:", String(e).slice(0, 200)));
await page.goto(`${BASE}/#/libviz/numpy/numpy-slicing`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(650);
let txt = await page.locator("body").innerText();
console.log("len at 650ms:", txt.length);
console.log("head500:", txt.slice(0, 500).replace(/\n/g, " | "));
await page.waitForTimeout(2000);
txt = await page.locator("body").innerText();
console.log("len at 2650ms:", txt.length, "has Slicing:", txt.includes("Slicing"));
console.log("URL now:", page.url());
await browser.close();
