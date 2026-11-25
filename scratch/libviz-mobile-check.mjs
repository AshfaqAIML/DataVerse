/** Mobile (390px) verification of the Library Studio. */
import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const errors = [];
let fails = 0;

// catalogue + one demo per library at phone width
const pages = [
  ["#/libviz", "Library Studio", "hub"],
  ["#/libviz/numpy/numpy-matmul", "Matrix multiplication", "np"],
  ["#/libviz/pandas/pandas-merging", "Merging", "pd"],
  ["#/libviz/plotting/plotting-trends", "Trends", "plt"],
  ["#/libviz/sklearn/sklearn-pca", "PCA", "sk"],
];
for (const [dark, tag] of [[false, "light"], [true, "dark"]]) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    colorScheme: dark ? "dark" : "light",
    isMobile: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 150)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 150)); });
  for (const [hash, title, name] of pages) {
    await page.goto(`${BASE}/${hash}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /run real Python|Start learning/i }).first().waitFor({ timeout: 15000 }).catch(() => {});
    // the mobile menu is a drawer; body text should still contain the title after settle
    await page.waitForFunction((t) => document.body.innerText.includes(t), title, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(400);
    const text = await page.locator("body").innerText().catch(() => "");
    // horizontal overflow check — nothing may exceed the 390px viewport
    const overflow = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      return document.documentElement.scrollWidth - w;
    });
    const ok = text.includes(title) && overflow <= 2;
    if (!ok) { fails++; console.log(`FAIL mobile ${tag} ${name}: title=${text.includes(title)} overflow=${overflow}px`); }
    else console.log(`ok   mobile ${tag} ${name} (overflow ${overflow}px)`);
    await page.screenshot({ path: `scratch/libviz-mob-${name}-${tag}.png` });
  }
  await context.close();
}
console.log(`mobile failures: ${fails}, page errors: ${errors.length}`);
errors.slice(0, 5).forEach((e) => console.log("  " + e));
await browser.close();
process.exit(fails ? 1 : 0);
