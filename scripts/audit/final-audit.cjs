/**
 * Final comprehensive visual + functional audit harness.
 * Captures every major route at 4 viewports x 2 themes, and records:
 *  - console errors / page errors
 *  - horizontal overflow metrics + offending elements
 *  - failed requests (dead links, 4xx/5xx assets & API calls)
 * Usage: node scripts/audit/final-audit.cjs [--quick]
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = "http://localhost:3000/";
const OUT = "/home/z/my-project/scratch/final-audit";
fs.mkdirSync(OUT, { recursive: true });

// [routeLabel, hash]
const ROUTES = [
  ["home", "#/"],
  ["explore", "#/explore"],
  ["roadmap", "#/roadmap"],
  ["projects", "#/projects"],
  ["career", "#/career"],
  ["placement", "#/placement"],
  ["school-math", "#/school/mathematics"],
  ["subject-math", "#/subject/arithmetic-foundations"],
  ["python-home", "#/course"],
  ["python-part", "#/part/B"],
  ["python-lesson", "#/lesson/a-01"],
  ["sql-home", "#/sql"],
  ["sql-lesson", "#/sql/lesson/a-01"],
  ["math-home", "#/math"],
  ["math-lesson", "#/math/lesson/a-01"],
  ["numpy-home", "#/numpy"],
  ["numpy-lesson", "#/numpy/lesson/b-01"],
  ["classical-home", "#/classical"],
  ["classical-lesson", "#/classical/lesson/a-01"],
  ["dataviz-home", "#/visuals"],
  ["labs", "#/labs"],
  ["lab-python", "#/lab/python"],
  ["lab-sql", "#/lab/sql"],
  ["dashboard", "#/dashboard"],
  ["assessments", "#/assessments"],
  ["tutor", "#/tutor"],
  ["playground", "#/playground"],
  ["sql-lab", "#/sql/lab"],
  ["study", "#/study/cmwpdnkac001qpwbnjb3jq5zm"],
];

const VIEWPORTS = [
  ["d", 1440, 900],   // standard desktop
  ["t", 834, 1112],   // tablet
  ["m", 390, 844],    // mobile
  ["s", 360, 740],    // small mobile
];
const THEMES = ["light", "dark"];

const quick = process.argv.includes("--quick");

(async () => {
  const browser = await chromium.launch();
  const report = { consoleErrors: {}, pageErrors: {}, overflow: {}, failedRequests: {}, notes: [] };
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // global collectors
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const t = msg.text();
      if (/favicon|Download the React DevTools/i.test(t)) return;
      report.consoleErrors[current] = report.consoleErrors[current] || [];
      report.consoleErrors[current].push(t.slice(0, 300));
    }
  });
  page.on("pageerror", (err) => {
    report.pageErrors[current] = report.pageErrors[current] || [];
    report.pageErrors[current].push(String(err).slice(0, 300));
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      report.failedRequests[current] = report.failedRequests[current] || [];
      report.failedRequests[current].push(`${res.status()} ${res.url().slice(0, 160)}`);
    }
  });
  page.on("requestfailed", (req) => {
    const fail = req.failure()?.errorText || "";
    if (/ERR_CONNECTION_REFUSED|ERR_EMPTY_RESPONSE|net::ERR/.test(fail)) {
      report.notes.push(`REQUEST FAILED ${fail} @ ${current} — SERVER DIED?`);
    }
  });

  let current = "init";

  for (const [label, hash] of ROUTES) {
    if (quick && !["home", "python-lesson", "math-lesson", "dashboard", "lab-python"].includes(label)) continue;
    for (const theme of THEMES) {
      for (const [vpl, w, h] of VIEWPORTS) {
        current = `${label}/${theme}/${vpl}`;
        await page.setViewportSize({ width: w, height: h });
        // set theme via localStorage before load
        await page.goto(BASE + "#/", { waitUntil: "domcontentloaded" }).catch(() => {});
        await page.evaluate((t) => {
          try { localStorage.setItem("theme", t); } catch {}
          document.documentElement.classList.toggle("dark", t === "dark");
          document.documentElement.style.colorScheme = t;
        }, theme).catch(() => {});
        await page.goto(BASE + hash, { waitUntil: "networkidle", timeout: 45000 }).catch(() => {});
        await page.waitForTimeout(quick ? 700 : 1200);
        // re-assert theme class after hydration
        await page.evaluate((t) => {
          const root = document.documentElement;
          const isDark = root.classList.contains("dark");
          if ((t === "dark") !== isDark) {
            root.classList.toggle("dark", t === "dark");
          }
        }, theme);
        await page.waitForTimeout(300);

        // overflow + layout metrics (guard against mid-audit navigation)
        const metrics = await page.evaluate(() => {
          const doc = document.documentElement;
          const sw = doc.scrollWidth, cw = doc.clientWidth;
          const overflow = sw - cw;
          let offenders = [];
          if (overflow > 1) {
            const all = document.querySelectorAll("*");
            for (const el of all) {
              const r = el.getBoundingClientRect();
              if (r.right > cw + 1 || r.left < -1) {
                const cs = getComputedStyle(el);
                if (cs.position === "fixed") continue;
                offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0] || ""} L${Math.round(r.left)} R${Math.round(r.right)}`);
                if (offenders.length > 6) break;
              }
            }
          }
          // elements extending past viewport (clipping risk)
          const tinyText = [];
          return { overflow, sw, cw, offenders, title: document.title };
        }).catch(() => ({ overflow: -1, skipped: true }));

        const key = `${label}/${theme}/${vpl}`;

        // blank-page guard: verify content actually rendered
        const bodyLen = await page.evaluate(() => document.body.innerText.trim().length).catch(() => -1);
        if (bodyLen < 30) {
          report.notes.push(`BLANK PAGE at ${key} (bodyText len ${bodyLen}) — server or render failure`);
        }

        if (metrics.overflow > 1) {
          report.overflow[key] = { px: metrics.offenders?.length ? metrics.overflow : metrics.overflow, offenders: metrics.offenders };
        }

        // screenshots: desktop+mobile both themes; tablet only light; small only light
        const shoot = theme === "light" || vpl === "m" || vpl === "d";
        if (shoot) {
          const file = path.join(OUT, `${label}-${theme}-${vpl}.png`);
          await page.screenshot({ path: file, fullPage: false });
        }
        if (quick) break; // quick: light theme only
      }
      if (quick) break;
    }
    console.log("audited", label);
  }

  fs.writeFileSync(path.join(OUT, "audit-report.json"), JSON.stringify(report, null, 2));
  const errCount = Object.keys(report.consoleErrors).length + Object.keys(report.pageErrors).length;
  console.log(`\n=== AUDIT DONE ===`);
  console.log(`console-error routes: ${Object.keys(report.consoleErrors).length}`);
  console.log(`page-error routes: ${Object.keys(report.pageErrors).length}`);
  console.log(`overflow routes: ${Object.keys(report.overflow).length}`);
  console.log(`failed-request routes: ${Object.keys(report.failedRequests).length}`);
  console.log(`screenshot dirs: ${OUT}`);
  await browser.close();
})();
