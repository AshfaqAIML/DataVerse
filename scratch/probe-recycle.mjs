import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
let page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", String(e).slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE:", m.text().slice(0, 300)); });

// first page works?
await page.goto(`${BASE}/#/libviz/numpy/numpy-slicing`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
console.log("page1 title ok:", (await page.locator("body").innerText()).includes("Slicing"));

// recycle like the failing script
await page.close();
page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR2:", String(e).slice(0, 300)));
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE2:", m.text().slice(0, 300)); });
await page.goto(`${BASE}/#/libviz/pandas/pandas-dataframe`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
const txt = await page.locator("body").innerText();
console.log("page2 len:", txt.length, "has DataFrames:", txt.includes("DataFrames"));
console.log("page2 head:", txt.slice(0, 400).replace(/\n/g, " | "));
await browser.close();
