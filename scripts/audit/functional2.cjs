/**
 * Functional pass 2: textbook reader features (notes, bookmarks, width,
    keyboard nav), admin panel, theme toggle, and mobile nav drawer.
 */
const { chromium } = require("playwright");
const fs = require("fs");
const OUT = "/home/z/my-project/scratch/final-audit/authed";
const results = [];
const log = (name, ok, detail = "") => {
  results.push({ name, ok, detail: String(detail).slice(0, 260) });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + String(detail).slice(0, 140) : ""}`);
};

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));

  // ---------- TEXTBOOK READER: notes + bookmarks (guest path, localStorage) ----------
  await page.goto("http://localhost:3000/#/lesson/a-01", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(2500);
  let txt = await page.evaluate(() => document.body.innerText);
  log("textbook: lesson renders", /What Programming Means|Why Python/i.test(txt));

  // reading-width control
  const widthBtn = page.getByRole("radio", { name: /reading width/i }).first()
    .or(page.locator('[aria-label="Adjust reading width"]')).first();
  log("textbook: width control present", (await widthBtn.count()) > 0);

  // bookmark toggle
  const bmBtn = page.locator('button[aria-label*="bookmark" i], button:has(svg.lucide-bookmark), button:has(svg.lucide-bookmark-check)').first();
  const bmCount = await page.locator('button[aria-label*="bookmark" i]').count()
    + await page.locator('button:has(svg.lucide-bookmark)').count();
  if (bmCount > 0) {
    await bmBtn.click({ timeout: 4000 });
    await page.waitForTimeout(600);
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    log("textbook: bookmark toggles + persists", /bookmark/i.test(stored));
  } else log("textbook: bookmark toggle", false, "no bookmark button found");

  // notes — open the notes area in the rail
  const noteArea = page.locator("#dv-note-area");
  if (await noteArea.count()) {
    await noteArea.scrollIntoViewIfNeeded();
    await noteArea.fill("Regression note — verify persistence");
    await page.waitForTimeout(800); // prefs store auto-saves
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    log("textbook: note writes + persists", /Regression note/.test(stored));
    await page.screenshot({ path: OUT + "/textbook-note.png" });
  } else {
    // maybe notes section is collapsed: click "My notes" expander
    const exp = page.getByRole("button", { name: /my notes/i }).first();
    if (await exp.count()) {
      await exp.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(600);
      const na = page.locator("#dv-note-area");
      if (await na.count()) {
        await na.fill("Regression note — verify persistence");
        await page.waitForTimeout(800);
        const stored = await page.evaluate(() => JSON.stringify(localStorage));
        log("textbook: note writes + persists", /Regression note/.test(stored));
      } else log("textbook: notes", false, "textarea still absent");
    } else log("textbook: notes", false, "no notes UI found");
  }

  // keyboard navigation: arrow keys / j-k?
  const beforeHash = await page.evaluate(() => location.hash);
  await page.locator("main").first().click({ timeout: 3000 }).catch(() => {});
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(900);
  const afterHash = await page.evaluate(() => location.hash);
  log("textbook: keyboard lesson nav (→)", afterHash !== beforeHash, `${beforeHash} -> ${afterHash}`);
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(900);
  const backHash = await page.evaluate(() => location.hash);
  log("textbook: keyboard lesson nav (←)", backHash === beforeHash || backHash !== afterHash, `${afterHash} -> ${backHash}`);

  // progress bar present
  const bar = await page.locator('[role="progressbar"], [aria-label*="progress" i]').count();
  log("textbook: reading progress indicator", bar > 0);

  // math rendering in math course lesson
  await page.goto("http://localhost:3000/#/math/lesson/a-01", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(2500);
  const mathInfo = await page.evaluate(() => ({
    katex: document.querySelectorAll(".katex").length,
    rawDollar: /\$\$|\\frac|\\sum/.test(document.body.innerText),
  }));
  log("math: KaTeX renders (no raw LaTeX)", mathInfo.katex > 0 && !mathInfo.rawDollar, `katex nodes: ${mathInfo.katex}`);
  await page.screenshot({ path: OUT + "/math-lesson-math.png" });

  // ---------- THEME TOGGLE via UI ----------
  const themeBtn = page.locator('button[aria-label*="dark mode" i], button[aria-label*="theme" i]').first();
  if (await themeBtn.count()) {
    const before = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    await themeBtn.click();
    await page.waitForTimeout(700);
    const after = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    log("theme: toggle flips .dark", before !== after, `${before} -> ${after}`);
    await page.screenshot({ path: OUT + "/math-lesson-toggled-theme.png" });
    await themeBtn.click(); // restore
    await page.waitForTimeout(400);
  } else log("theme: toggle", false, "button not found");

  // ---------- MOBILE NAV DRAWER ----------
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://localhost:3000/#/", { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const menuBtn = page.locator('button[aria-label*="menu" i], button[aria-label*="Open menu" i]').first();
  if (await menuBtn.count()) {
    await menuBtn.click({ timeout: 4000 });
    await page.waitForTimeout(800);
    txt = await page.evaluate(() => document.body.innerText);
    const expanded = await menuBtn.getAttribute("aria-expanded").catch(() => null);
    log("mobile: nav drawer opens", /Explore|Learning Paths|Schools/.test(txt) && expanded !== null, `aria-expanded=${expanded}`);
    await page.screenshot({ path: OUT + "/mobile-nav-drawer.png" });
    // first link in drawer navigates
    const link = page.locator('button:has-text("Explore")').last();
    await link.click({ timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const h = await page.evaluate(() => location.hash);
    log("mobile: drawer link navigates", h === "#/explore", h);
  } else log("mobile: nav drawer", false, "no menu button at 390px");

  // ---------- ADMIN ----------
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 45000 }); // fresh load, guest
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Sign in", exact: true }).first().click({ timeout: 6000 });
  await page.waitForTimeout(700);
  const dlg = page.locator('[role="dialog"]').first();
  await dlg.locator('input[type="email"]').fill("admin@dataverse.academy");
  await dlg.locator('input[type="password"]').fill("Admin123!");
  await dlg.locator('button[type="submit"]').click();
  await page.waitForTimeout(3000);
  txt = await page.evaluate(() => document.body.innerText);
  const adminAuthed = !/Sign in to your account/.test(txt);
  log("admin: sign-in", adminAuthed);
  if (adminAuthed) {
    // admin surface: try the admin API via fetch (RBAC-gated)
    const adminApi = await page.evaluate(async () => {
      const r = await fetch("/api/users?pageSize=3");
      const j = await r.json().catch(() => null);
      return { status: r.status, total: j?.meta?.pagination?.total };
    });
    log("admin: users API (RBAC)", adminApi.status === 200 && adminApi.total >= 5, JSON.stringify(adminApi));
    const headerTxt = txt.slice(0, 400);
    log("admin: header shows account", /Admin|account|Dashboard/i.test(headerTxt));
    await page.screenshot({ path: OUT + "/admin-authed.png" });
  }

  log("no page errors in pass 2", errs.length === 0, errs.slice(0, 3).join(" | "));
  fs.writeFileSync(OUT + "/functional2-results.json", JSON.stringify(results, null, 2));
  console.log(`\n=== PASS 2: ${results.filter((r) => r.ok).length}/${results.length} ===`);
  await browser.close();
})();
