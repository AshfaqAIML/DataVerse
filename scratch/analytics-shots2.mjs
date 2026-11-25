import { chromium } from "playwright";
const BASE = "http://localhost:3000";
const browser = await chromium.launch();

async function shot(hash, file, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport ?? { width: 1440, height: 950 }, colorScheme: opts.dark === false ? "light" : "dark" });
  if (opts.login) {
    // context-level login: the cookie jar is shared with the page
    await ctx.request.post(`${BASE}/api/auth/login`, {
      data: { email: "asha@dataverse.dev", password: "learn-and-verify-2026" },
      headers: { "Content-Type": "application/json" },
    });
  }
  const page = await ctx.newPage();
  await page.goto(`${BASE}/${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(opts.wait ?? 1500);
  if (opts.scroll != null) {
    await page.evaluate((y) => window.scrollTo(0, y), opts.scroll);
    await page.waitForTimeout(500);
  }
  if (opts.anchor) {
    const y = await page.evaluate((id) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY - 90 : 2600;
    }, opts.anchor);
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: `scratch/ana-${file}.png`, fullPage: opts.full ?? false });
  console.log(`shot ${file}`);
  await ctx.close();
}

await shot("#/roadmap", "roadmap-top2", { wait: 1300 });
await shot("#/roadmap", "roadmap-clusters2", { scroll: 800, wait: 900 });
await shot("#/roadmap", "roadmap-classical2", { anchor: "classical-map", wait: 1300 });
await shot("#/roadmap", "roadmap-light2", { dark: false, scroll: 600, wait: 900 });
await shot("#/dashboard", "dash-week2", { login: true, scroll: 250 });
await shot("#/dashboard", "dash-empty2", { login: true, dark: false, scroll: 1900 });
await browser.close();
console.log("done");
