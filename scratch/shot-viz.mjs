import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

const shot = async (hash, name, opts = {}) => {
  await page.goto(`${BASE}/#${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(opts.wait ?? 1600);
  // dismiss any fixed overlays? none expected on these routes
  if (opts.dark) {
    await page.emulateMedia({ colorScheme: "dark" });
    // the app uses next-themes with class strategy; toggle via localStorage then reload
    await page.evaluate(() => {
      localStorage.setItem("theme", "dark");
    });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(opts.wait ?? 1400);
  }
  await page.screenshot({ path: `scratch/${name}.png`, fullPage: opts.full ?? false });
  console.log("shot", name);
};

// hub
await shot("visuals", "vl-hub", { full: false });
await shot("visuals", "vl-hub-dark", { dark: true });
// focused views — a representative slice of all three domains
await shot("visuals/coordinate-plane", "vl-coord");
await shot("visuals/function-grapher", "vl-fn");
await shot("visuals/matrix-multiply", "vl-mmul");
await shot("visuals/optimization", "vl-opt");
await shot("visuals/histogram", "vl-hist");
await shot("visuals/hypothesis-testing", "vl-hyp", { dark: true });
await shot("visuals/regression", "vl-reg");
await shot("visuals/decision-boundaries", "vl-knn");
await shot("visuals/confusion-matrix", "vl-cm");
await shot("visuals/broadcasting", "vl-bcast", { dark: true });
await shot("visuals/algorithms", "vl-algo");

// interaction test: gradient page — drag the point, check readouts change
await page.emulateMedia({ colorScheme: "light" });
await page.evaluate(() => localStorage.setItem("theme", "light"));
await page.goto(`${BASE}/#/visuals/gradient`, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const before = await page.textContent("figure");
await page.mouse.move(760, 500);
await page.mouse.down();
await page.mouse.move(900, 420, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(400);
const after = await page.textContent("figure");
console.log("gradient drag changed content:", before !== after);

// search filter test
await page.goto(`${BASE}/#/visuals`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.fill('input[aria-label="Search the visual library"]', "threshold");
await page.waitForTimeout(500);
const cards = await page.locator("button.dv-card-topline").count();
console.log("search 'threshold' cards:", cards);
await page.fill('input[aria-label="Search the visual library"]', "gradient");
await page.waitForTimeout(500);
const cards2 = await page.locator("button.dv-card-topline").count();
console.log("search 'gradient' cards:", cards2);

// hub full page
await page.fill('input[aria-label="Search the visual library"]', "");
await page.waitForTimeout(400);
await page.screenshot({ path: "scratch/vl-hub-full.png", fullPage: true });
console.log("hub full shot done");

await browser.close();
