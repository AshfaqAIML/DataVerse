/* Reduced-motion verification: open key routes with prefers-reduced-motion
 * enabled and assert that reveal states are forced visible and animations
 * are neutralised (0.01ms) by the base safety rule in globals.css. */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const results = {};
  for (const [name, hash] of [
    ["home", "#/"],
    ["explore", "#/explore"],
    ["labs", "#/labs"],
    ["course", "#/course"],
  ]) {
    await page.goto(`http://localhost:3000/${hash}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2500);
    results[name] = await page.evaluate(() => {
      const reveals = Array.from(document.querySelectorAll(".dv-reveal"));
      const forcedVisible = reveals.every(
        (el) =>
          getComputedStyle(el).opacity === "1" &&
          getComputedStyle(el).transform === "none"
      );
      const sample = document.querySelector(
        ".dv-page, [data-slot='progress-indicator'], .dv-aurora"
      );
      const animNeutral =
        !sample ||
        getComputedStyle(sample).animationDuration === "0.00001s" ||
        getComputedStyle(sample).transitionDuration === "0.00001s" ||
        getComputedStyle(sample).animationDuration === "";
      const aurora = document.querySelector(".dv-aurora");
      const auroraStopped = !aurora || getComputedStyle(aurora, "::before").animationDuration === "0.00001s";
      return {
        revealCount: reveals.length,
        forcedVisible,
        animNeutral,
        auroraStopped,
      };
    });
  }
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
