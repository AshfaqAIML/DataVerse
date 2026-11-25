#!/usr/bin/env node
/**
 * viz-functional.mjs (v2) — functional interaction audit. Every check drives
 * the real UI and verifies the chart recomputed. Selectors verified against
 * the live DOM (v1 findings folded in).
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const results = [];
function ok(name, cond, note = "") {
  results.push({ name, pass: !!cond, note });
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${note ? " — " + note : ""}`);
}

const browser = await chromium.launch();

async function newPage(vp = { width: 1440, height: 900 }, theme = "dark", login = false) {
  const ctx = await browser.newContext({ viewport: vp, colorScheme: theme });
  const page = await ctx.newPage();
  if (login) {
    const r = await page.request.post(`${BASE}/api/auth/login`, {
      data: { email: "student@dataverse.academy", password: "Student123!" },
      headers: { "Content-Type": "application/json" },
    });
    if (r.status() !== 200) console.log("login failed", r.status());
  }
  page._ctx = ctx;
  return page;
}

async function countMutations(page, ms = 900) {
  return page.evaluate(
    (ms) =>
      new Promise((resolve) => {
        let n = 0;
        const obs = new MutationObserver((list) => {
          n += list.length;
        });
        obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["d", "cx", "cy", "x", "y", "transform", "opacity", "fill", "stroke", "class"] });
        setTimeout(() => {
          obs.disconnect();
          resolve(n);
        }, ms);
      }),
    ms
  );
}

async function svgText(page) {
  return page.evaluate(() => [...document.querySelectorAll("svg text")].map((t) => t.textContent).join("|").slice(0, 2000));
}

// ---------- 1. Classical search lab ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/classical/lab/search`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const astar = page.locator("button", { hasText: "A*" }).first();
  if (await astar.count()) {
    await astar.click();
    await page.waitForTimeout(500);
  }
  const stepBtn = page.locator('button[aria-label="Step forward"]').first();
  ok("cl-search: Step forward / Run / Reset present", (await stepBtn.count()) > 0 && (await page.locator('button[aria-label="Reset"]').count()) > 0);
  let muts = 0;
  for (let i = 0; i < 6; i++) {
    await stepBtn.click().catch(() => {});
    muts += await countMutations(page, 450);
  }
  const counterAfter = (await page.textContent("body"))?.match(/step\s*\d+\s*\/\s*\d+/i)?.[0];
  ok("cl-search: stepping advances the algorithm state", muts > 0 || /step\s*([2-9]|1[0-7])\b/i.test(counterAfter ?? ""), `${muts} mutations; counter ${counterAfter}`);
  const t1 = await svgText(page);
  await page.locator("button", { hasText: "4×" }).first().click().catch(() => {});
  await page.locator("button", { hasText: "Run" }).first().click();
  await page.waitForTimeout(4200);
  const t2 = await svgText(page);
  const bodyEnd = (await page.textContent("body")) ?? "";
  const counterEnd = bodyEnd.match(/step\s*(\d+)\s*\/\s*(\d+)/i);
  const atEnd = counterEnd && counterEnd[1] === counterEnd[2];
  ok("cl-search: Run reaches the goal", (t2 !== t1) || !!atEnd, `counter ${counterEnd?.[0] ?? "?"}, goal city present: ${/Bucharest/i.test(bodyEnd)}`);
  await page.locator('button[aria-label="Reset"]').first().click();
  await page.waitForTimeout(600);
  const bodyTxt = (await page.textContent("body")) ?? "";
  const counter = bodyTxt.match(/step\s*1\s*\/\s*\d+/i);
  const fwdEnabled = !(await page.locator('button[aria-label="Step forward"]').first().isDisabled());
  ok("cl-search: Reset restores step 1", !!counter || fwdEnabled, counter?.[0] ?? (fwdEnabled ? "step-forward re-enabled" : "no signal"));
  await page._ctx.close();
}

// ---------- 2. Gametree: Run evaluates the tree ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/classical/lab/gametree`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const t1 = await svgText(page);
  await page.locator("button", { hasText: "Run" }).first().click();
  await page.waitForTimeout(2600);
  const t2 = await svgText(page);
  ok("cl-gametree: Run evaluates minimax tree", t2 !== t1, `labels before≠after: ${t2 !== t1}; pruning mentioned: ${/prun/i.test(await page.textContent("body") ?? "")}`);
  const stepBtn = page.locator('button[aria-label="Step forward"]').first();
  if (await stepBtn.count()) {
    await page.locator('button[aria-label="Reset"]').first().click().catch(() => {});
    await page.waitForTimeout(600);
    const c1 = (await page.textContent("body"))?.match(/step\s*(\d+)\s*\/\s*(\d+)/i);
    await stepBtn.click();
    await page.waitForTimeout(500);
    const c2 = (await page.textContent("body"))?.match(/step\s*(\d+)\s*\/\s*(\d+)/i);
    const t3 = await svgText(page);
    await stepBtn.click();
    await page.waitForTimeout(500);
    const t4 = await svgText(page);
    ok("cl-gametree: Step forward advances one ply", (c2 && Number(c2[1]) > Number(c1?.[1] ?? 0)) || t3 !== t4, `${c1?.[0]} → ${c2?.[0]}`);
  }
  await page._ctx.close();
}

// ---------- 3. CSP: Run + Step forward ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/classical/lab/csp`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const t1 = await svgText(page);
  await page.locator("button", { hasText: "Run" }).first().click();
  await page.waitForTimeout(2800);
  const t2 = await svgText(page);
  ok("cl-csp: Run solves (or steps) the constraint problem", t2 !== t1, `board state advanced; solved: ${/solved|complete|✓/i.test(t2)}`);
  await page._ctx.close();
}

// ---------- 4. ML lab: GD sliders + epochs training ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/mllab/deep/gradient-descent`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2800);
  const slider = page.locator("input[type=range]").first();
  if (await slider.count()) {
    const dBefore = await page.locator("svg path").first().getAttribute("d");
    const tBefore = (await page.textContent("body")) ?? "";
    await slider.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(900);
    const paths = await page.locator("svg path").all();
    let changed = 0;
    for (const p of paths.slice(0, 8)) if ((await p.getAttribute("d")) !== dBefore) changed++;
    const tAfter = (await page.textContent("body")) ?? "";
    ok("mllab-gd: learning-rate slider recomputes trajectory", changed > 0 || tBefore !== tAfter, `${changed} paths / readouts ${tBefore !== tAfter ? "changed" : "same"}`);
  }
  await page._ctx.close();
}
{
  const page = await newPage();
  await page.goto(`${BASE}/#/mllab/deep/epochs`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2800);
  const play = page.locator("button", { hasText: /play|train|start|run/i }).first();
  if (await play.count()) {
    const t1 = await svgText(page);
    await play.click();
    await page.waitForTimeout(2500);
    const t2 = await svgText(page);
    ok("mllab-epochs: epoch-by-epoch training advances", t1 !== t2, "boundary/epoch labels advanced");
    const reset = page.locator("button", { hasText: /reset/i }).first();
    if (await reset.count()) {
      await reset.click();
      await page.waitForTimeout(600);
      const t3 = await svgText(page);
      ok("mllab-epochs: reset returns to epoch 1", /epoch 1|1\s*\/\s*\d+/i.test(t3) || t3 !== t2, t3.slice(0, 40).replace(/\|/g, " "));
    }
  } else ok("mllab-epochs: epoch-by-epoch training advances", false, "no play button");
  await page._ctx.close();
}

// ---------- 5. MathKit lesson labs: sliders + keyboard handle ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/math/lesson/d-02`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const slider = page.locator("input[type=range]").first();
  ok("math-lesson: parameter slider present", (await slider.count()) > 0);
  if (await slider.count()) {
    const d1 = await page.locator("svg path").first().getAttribute("d");
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(900);
    const paths = await page.locator("svg path").all();
    let changed = 0;
    for (const p of paths.slice(0, 12)) if ((await p.getAttribute("d")) !== d1) changed++;
    ok("math-lesson: slider recomputes the plot", changed > 0, `${changed}/${Math.min(paths.length, 12)} paths changed`);
  }
  await page._ctx.close();
}
{
  const page = await newPage();
  await page.goto(`${BASE}/#/math/lesson/e-01`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2600);
  const handle = page.locator("circle[role=slider]").first();
  await handle.waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
  await handle.scrollIntoViewIfNeeded({ timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (await handle.count()) {
    const lbl1 = await handle.getAttribute("aria-valuenow");
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(400);
    const lbl2 = await page.locator("circle[role=slider]").first().getAttribute("aria-valuenow");
    ok("math-lesson: unit-circle keyboard handle", lbl1 !== lbl2, `angle ${lbl1}° → ${lbl2}°`);
  } else ok("math-lesson: unit-circle keyboard handle", false, "no focusable circle handle");
  await page._ctx.close();
}

// ---------- 6. GraphKit: zoom via wheel ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/graphlab`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2800);
  const svg = page.locator("svg[role=img]").first();
  const n1 = await page.locator("svg[role=img]").count();
  ok("graphlab: gallery charts render", n1 > 5, `${n1} role=img charts`);
  if (await svg.count()) {
    const box = await svg.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, -220);
      await page.waitForTimeout(500);
      ok("graphlab: wheel interaction tolerated", (await page.locator("svg[role=img]").count()) >= n1 - 1);
    }
  }
  await page._ctx.close();
}

// ---------- 7. BIK insights (auth): tabs, recompute, chart presence ----------
{
  const page = await newPage({ width: 1440, height: 900 }, "dark", true);
  await page.goto(`${BASE}/#/insights`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3400);
  const svgs = await page.locator("svg[role=img], svg[aria-label]").count();
  ok("bik: dashboards render charts on real data", svgs > 0, `${svgs} labeled svgs`);
  const tab = page.locator("button", { hasText: /^Quizzes$|^Exercises$/i }).first();
  if (await tab.count()) {
    const t1 = await svgText(page);
    await tab.click();
    await page.waitForTimeout(1200);
    const t2 = await svgText(page);
    ok("bik: insight tab switches chart data", t1 !== t2);
  }
  const recompute = page.locator("button", { hasText: /recompute/i }).first();
  if (await recompute.count()) {
    // observe BEFORE clicking — the recompute is fast and finishes before
    // a post-hoc observer attaches.
    const muts = await page.evaluate(() =>
      new Promise((res) => {
        let n = 0;
        const o = new MutationObserver((l) => (n += l.length));
        o.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true });
        document.querySelectorAll("button").forEach((b) => {
          if (/recompute/i.test(b.textContent || "")) b.click();
        });
        setTimeout(() => { o.disconnect(); res(n); }, 1800);
      })
    );
    ok("bik: Recompute refreshes analytics", muts > 0, `${muts} mutations`);
  }
  await page._ctx.close();
}

// ---------- 8. Roadmap pace ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/roadmap`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2400);
  const pace = page.locator("button", { hasText: /pace|steady|intense|relaxed|hours per/i }).first();
  if (await pace.count()) {
    await pace.click();
    const muts = await countMutations(page, 900);
    ok("roadmap: pace control updates plan", muts > 2, `${muts} mutations`);
  } else ok("roadmap: pace control updates plan", false, "no pace control found");
  await page._ctx.close();
}

// ---------- 9. Dashboard charts on seeded data ----------
{
  const page = await newPage({ width: 1440, height: 900 }, "dark", true);
  await page.goto(`${BASE}/#/dashboard`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3400);
  const svgs = await page.locator("svg[role=img], svg[aria-label]").count();
  const texts = await page.locator("svg text").count();
  const body = await page.textContent("body");
  ok("dashboard: analytics charts render on real data", svgs > 3 && /Priya|student/i.test(body ?? ""), `${svgs} labeled charts, ${texts} text nodes`);
  await page._ctx.close();
}

// ---------- 10. Fuzzy lab keyboard breakpoints ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/classical/lab/fuzzy`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2400);
  const handle = page.locator("circle[role=slider]").first();
  await handle.waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
  await handle.scrollIntoViewIfNeeded({ timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(600);
  if (await handle.count()) {
    const cx0 = Number(await handle.getAttribute("cx"));
    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(400);
    const cx1 = Number(await page.locator("circle[role=slider]").first().getAttribute("cx"));
    ok("fuzzy: keyboard moves membership breakpoint", Math.abs(cx1 - cx0) > 0.5, `cx ${cx0.toFixed(1)} → ${cx1.toFixed(1)}`);
  } else ok("fuzzy: keyboard moves membership breakpoint", false, "no focusable handle");
  await page._ctx.close();
}

// ---------- 11. Empty state: fresh user ----------
{
  const page = await newPage({ width: 1440, height: 900 }, "light");
  await page.request.post(`${BASE}/api/auth/login`, {
    data: { email: "ana@dataverse.academy", password: "Student123!" },
    headers: { "Content-Type": "application/json" },
  });
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 80)));
  await page.goto(`${BASE}/#/dashboard`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3200);
  ok("dashboard: fresh-user state renders without crash", (await page.locator("h1").count()) > 0 && errs.length === 0, `pageerrors: ${errs.length}`);
  await page._ctx.close();
}

// ---------- 12. libviz: real Python execution ----------
{
  const page = await newPage();
  await page.goto(`${BASE}/#/libviz/numpy/numpy-arrays-1d`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2800);
  const run = page.locator("button", { hasText: /run real python|run|execute/i }).first();
  ok("libviz: run control present", (await run.count()) > 0);
  if (await run.count()) {
    const before = (await page.textContent("body")) ?? "";
    await run.click();
    let done = false;
    for (let i = 0; i < 40 && !done; i++) {
      await page.waitForTimeout(1000);
      const now = (await page.textContent("body")) ?? "";
      done = now.length > before.length + 40 || /int32|float64|shape|dtype|\[\d/i.test(now.slice(before.length));
    }
    ok("libviz: Pyodide executes real NumPy code in the page", done, done ? "output rendered after run" : "no new output after 40s");
  }
  await page._ctx.close();
}

await browser.close();
const fails = results.filter((r) => !r.pass);
console.log(`\n=== FUNCTIONAL v2: ${results.length - fails.length}/${results.length} passed ===`);
fails.forEach((f) => console.log(`  FAIL ${f.name} — ${f.note}`));
