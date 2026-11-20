/* Direct reduced-motion computed-style audit for the labs aurora. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/#/labs", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const aurora = document.querySelector(".dv-aurora");
    const auroraCs = aurora ? getComputedStyle(aurora, "::before") : null;
    const pageEl = document.querySelector(".dv-page");
    const prog = document.querySelector("[data-slot='progress-indicator']");
    const skel = document.querySelector(".dv-skel");
    return {
      auroraAnimName: auroraCs?.animationName,
      auroraAnimDur: auroraCs?.animationDuration,
      pageAnimDur: pageEl ? getComputedStyle(pageEl).animationDuration : null,
      progAnimDur: prog ? getComputedStyle(prog).animationDuration : null,
      progTransitionDur: prog ? getComputedStyle(prog).transitionDuration : null,
      skelSweep: skel ? getComputedStyle(skel, "::after").animationDuration : null,
    };
  });
  console.log(JSON.stringify(r, null, 2));
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
