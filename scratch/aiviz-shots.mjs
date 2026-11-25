import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();

async function shot(hash, file, actions = null, dark = true) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 }, colorScheme: dark ? "dark" : "light" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  if (actions) await actions(page);
  await page.screenshot({ path: `scratch/aiviz-${file}.png` });
  await ctx.close();
  console.log(`shot ${file}`);
}

const advance = (n) => async (page) => { for (let i = 0; i < n; i++) { await page.keyboard.press("ArrowRight"); await page.waitForTimeout(80); } };

await shot("classical/lab/search", "search-bi-dark", async (page) => {
  await page.getByRole("button", { name: "Bidirectional" }).click();
  await page.waitForTimeout(400);
  await advance(16)(page);
});
await shot("classical/lab/csp", "csp-graph-dark", async (page) => {
  await page.getByRole("button", { name: "Constraint graph" }).click();
  await page.waitForTimeout(400);
  await advance(14)(page);
});
await shot("classical/lab/csp", "csp-sudoku9-dark", async (page) => {
  await page.getByRole("button", { name: "Sudoku 9×9" }).click();
  await page.waitForTimeout(500);
  await advance(60)(page);
});
await shot("classical/lab/logic", "logic-resolution-dark", async (page) => {
  await page.getByRole("button", { name: "Resolution" }).click();
  await page.waitForTimeout(400);
  await advance(4)(page);
});
await shot("classical/lab/logic", "logic-unify-dark", async (page) => {
  await page.getByRole("button", { name: "Unification" }).click();
  await page.waitForTimeout(400);
  await advance(3)(page);
});
await shot("classical/lab/planning", "planning-graph-dark", async (page) => {
  await page.getByRole("button", { name: "Planning graph" }).click();
  await page.waitForTimeout(400);
  await advance(10)(page);
});
await shot("classical/lab/knowledge", "kr-semnet-dark", async (page) => {
  await advance(3)(page);
});
await shot("classical/lab/knowledge", "kr-frames-dark", async (page) => {
  await page.getByRole("button", { name: "Frames" }).click();
  await page.waitForTimeout(400);
  await advance(3)(page);
});
await shot("classical/lab/knowledge", "kr-ontology-dark");
await shot("classical/lab/knowledge", "kr-kg-dark", async (page) => {
  await page.getByRole("button", { name: "Knowledge graph" }).click();
  await page.waitForTimeout(400);
});
// light mode hero shots
await shot("classical/lab/search", "search-dls-light", async (page) => {
  await page.getByRole("button", { name: "Depth-limited" }).click();
  await page.waitForTimeout(400);
  await advance(10)(page);
}, false);
await shot("classical/lab/csp", "csp-graph-light", async (page) => {
  await page.getByRole("button", { name: "Constraint graph" }).click();
  await page.waitForTimeout(400);
  await advance(14)(page);
}, false);
await shot("classical/lab/knowledge", "kr-semnet-light", async (page) => {
  await advance(3)(page);
}, false);
await browser.close();
console.log("done");
