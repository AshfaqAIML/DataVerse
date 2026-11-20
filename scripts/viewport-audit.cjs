/* Responsive + overflow audit: loads key routes at phone/tablet widths and
   reports document-level horizontal overflow (the WCAG 1.4.10 reflow check). */
const routes = [
  ["home", "#/"],
  ["lesson", "#/lesson/a-01"],
  ["math-lesson", "#/math/lesson/a-01"],
  ["study", "#/study/cmwp4piif001qkdsjsvp1x7tf"],
  ["visuals", "#/visuals"],
  ["visual", "#/visual/vectors"],
  ["lab", "#/lab/python"],
  ["explore", "#/explore"],
  ["roadmap", "#/roadmap"],
  ["dashboard", "#/dashboard"],
  ["assessments", "#/assessments"],
  ["assessment", "#/assessment/cmwp4piiy002wkdsj0rdv5hsl"],
  ["sql-lesson", "#/sql/lesson/b-01"],
  ["classical-lesson", "#/classical/lesson/a-01"],
  ["course-home", "#/course"],
  ["tutor", "#/tutor"],
  ["placement", "#/placement"],
  ["dap", "#/dap"],
  ["viz-home", "#/viz"],
  ["projects", "#/projects"],
  ["career", "#/career"],
  ["sql-lab", "#/sql/lab"],
  ["playground", "#/playground"],
];
const widths = process.argv.slice(2).map(Number);

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  let failures = 0;
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    for (const [name, hash] of routes) {
      try {
        await page.goto("http://localhost:3000/" + hash, { waitUntil: "networkidle", timeout: 45000 });
        await page.waitForTimeout(1200);
        const r = await page.evaluate(() => {
          const de = document.documentElement;
          const overflow = de.scrollWidth - de.clientWidth;
          // find the deepest offenders when overflowing
          let offenders = [];
          if (overflow > 1) {
            const vw = de.clientWidth;
            for (const el of document.querySelectorAll("body *")) {
              const b = el.getBoundingClientRect();
              if (b.width > 0 && (b.right > vw + 1 || b.left < -1) && b.right - b.left <= de.scrollWidth) {
                let p = el.parentElement, scrollable = false;
                while (p && p !== document.body) {
                  const s = getComputedStyle(p);
                  if (s.overflowX !== "visible") { scrollable = true; break; }
                  p = p.parentElement;
                }
                if (scrollable) continue;
                offenders.push(`${el.tagName.toLowerCase()}.${(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || "").toString().split(" ").slice(0,3).join(".")} right=${Math.round(b.right)}`);
                if (offenders.length >= 4) break;
              }
            }
          }
          return { overflow, offenders };
        });
        if (r.overflow > 1) {
          failures++;
          console.log(`✗ ${w}px ${name}: overflow ${r.overflow}px — ${r.offenders.join(" | ")}`);
        }
      } catch (e) {
        console.log(`! ${w}px ${name}: ${e.message.split("\n")[0]}`);
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(failures === 0 ? "ALL CLEAN" : `${failures} overflow failures`);
})();
