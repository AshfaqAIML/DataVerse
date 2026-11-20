/* Reduced-motion audit #2 — waits for the labs hub to actually render. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/#/labs", { waitUntil: "networkidle" });
  await page.waitForSelector("header.dv-aurora", { timeout: 20000 });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const auroraCs = getComputedStyle(
      document.querySelector("header.dv-aurora"),
      "::before"
    );
    const reveal = document.querySelector(".dv-reveal");
    return {
      auroraAnimName: auroraCs.animationName,
      auroraAnimDur: auroraCs.animationDuration,
      auroraBg: auroraCs.backgroundImage.slice(0, 40),
      revealForcedVisible:
        !reveal ||
        (getComputedStyle(reveal).opacity === "1" &&
          getComputedStyle(reveal).transform === "none"),
    };
  });
  console.log(JSON.stringify(r));
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
