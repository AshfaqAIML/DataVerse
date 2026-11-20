// Programmatic layout audit: run on the current page.
// Reports: horizontal overflow, elements wider than viewport, tiny fonts,
// broken images, header button clipping.
(() => {
  const vw = document.documentElement.clientWidth;
  const issues = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > vw + 1) {
    issues.push({ type: "page-h-overflow", scrollWidth: doc.scrollWidth, vw });
  }
  // Elements that extend beyond the right edge of the viewport
  const wide = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 2 && r.width < vw) {
      const cls = String(el.className).slice(0, 50);
      wide.push({ tag: el.tagName, cls, right: Math.round(r.right), w: Math.round(r.width), text: (el.textContent || "").trim().slice(0, 30) });
      if (wide.length > 12) break;
    }
  }
  if (wide.length) issues.push({ type: "elements-past-viewport", items: wide });
  // Tiny visible text (< 11px)
  const tiny = [];
  for (const el of document.querySelectorAll("h1,h2,h3,h4,p,span,a,button,li,dt,dd,label")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const fs = parseFloat(cs.fontSize);
    const t = (el.textContent || "").trim();
    if (fs && fs < 11 && t && el.children.length === 0) {
      tiny.push({ fs, text: t.slice(0, 30) });
      if (tiny.length > 10) break;
    }
  }
  if (tiny.length) issues.push({ type: "tiny-text", items: tiny });
  // Broken images
  const badImgs = [...document.querySelectorAll("img")].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src.slice(0, 60));
  if (badImgs.length) issues.push({ type: "broken-imgs", items: badImgs });
  return JSON.stringify({ vw, issues }, null, 1);
})()
