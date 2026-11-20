(() => {
  // Verify the terminology grid: last card spans full width when odd count
  const heads = [...document.querySelectorAll('h2, h3, p')];
  const termHead = heads.find(h => /important terminology/i.test(h.textContent));
  if (!termHead) return JSON.stringify({ ok: false, step: 'head' });
  const grid = termHead.parentElement.querySelector('dl');
  if (!grid) return JSON.stringify({ ok: false, step: 'grid' });
  const cards = [...grid.children];
  const last = cards[cards.length - 1];
  const lastW = Math.round(last.getBoundingClientRect().width);
  const firstW = Math.round(cards[0].getBoundingClientRect().width);
  const vw = document.documentElement.clientWidth;
  return JSON.stringify({
    ok: true,
    count: cards.length,
    odd: cards.length % 2 === 1,
    firstCardW: firstW,
    lastCardW: lastW,
    lastSpansFull: lastW > firstW * 1.5,
    vw,
  });
})()
