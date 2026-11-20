/**
 * Capture remaining visual states: loading skeletons (API-delayed),
 * empty states (fresh account), auth dialog, mobile drawer, dashboard dark.
 */
const { chromium } = require("playwright");
const OUT = "/home/z/my-project/scratch/final-audit/authed";

(async () => {
  const browser = await chromium.launch();

  // ---------- 1. Loading skeleton: delay the lesson API ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.route("**/api/lessons/**", async (route) => {
      await new Promise((r) => setTimeout(r, 2600));
      await route.continue();
    });
    await p.goto("http://localhost:3000/#/study/cmwpdnkac001qpwbnjb3jq5zm", { waitUntil: "commit", timeout: 30000 });
    await p.waitForTimeout(1400);
    await p.screenshot({ path: OUT + "/state-loading-skeleton.png" });
    await ctx.close();
    console.log("loading skeleton captured");
  }

  // ---------- 2. Empty state: brand-new account dashboard ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto("http://localhost:3000/", { waitUntil: "domcontentloaded" });
    await p.evaluate(async () => {
      await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "ana@dataverse.academy", password: "Student123!" }) });
    });
    await p.goto("http://localhost:3000/#/dashboard", { waitUntil: "networkidle", timeout: 45000 });
    await p.waitForTimeout(3000);
    await p.screenshot({ path: OUT + "/state-empty-dashboard.png" });
    const t = await p.evaluate(() => document.body.innerText.slice(0, 500));
    console.log("empty dashboard snippet:", JSON.stringify(t.slice(150, 420)));
    await ctx.close();
  }

  // ---------- 3. Auth dialog (guest) ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto("http://localhost:3000/#/dashboard", { waitUntil: "networkidle", timeout: 45000 });
    await p.waitForTimeout(2000);
    await p.screenshot({ path: OUT + "/state-auth-gate.png" });
    // open the dialog if gated
    const sign = p.getByRole("button", { name: /sign in|continue|get started/i }).first();
    if (await sign.count()) { await sign.click().catch(() => {}); await p.waitForTimeout(700); }
    await p.screenshot({ path: OUT + "/state-auth-dialog.png" });
    await ctx.close();
    console.log("auth states captured");
  }

  // ---------- 4. Form validation state ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 30000 });
    await p.getByRole("button", { name: "Sign in", exact: true }).first().click();
    await p.waitForTimeout(600);
    const dlg = p.locator('[role="dialog"]').first();
    await dlg.locator('button[type="submit"]').click(); // empty submit
    await p.waitForTimeout(800);
    await p.screenshot({ path: OUT + "/state-form-validation.png" });
    await ctx.close();
    console.log("form validation captured");
  }

  // ---------- 5. Dashboard dark desktop (authed student) ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto("http://localhost:3000/", { waitUntil: "domcontentloaded" });
    await p.evaluate(async () => {
      await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "student@dataverse.academy", password: "Student123!" }) });
    });
    await p.goto("http://localhost:3000/#/dashboard", { waitUntil: "networkidle", timeout: 45000 });
    await p.waitForTimeout(2500);
    await p.evaluate(() => { document.documentElement.classList.add("dark"); });
    await p.waitForTimeout(600);
    await p.screenshot({ path: OUT + "/dashboard-authed-d-dark.png" });
    console.log("dashboard dark captured");
    await ctx.close();
  }

  await browser.close();
  console.log("ALL STATE CAPTURES DONE");
})();
