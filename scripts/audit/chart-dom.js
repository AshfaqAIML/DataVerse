(() => {
  const chart = document.querySelector('.recharts-wrapper');
  if (!chart) return 'no-chart';
  const cls = {};
  for (const el of chart.querySelectorAll('*')) {
    const c = el.getAttribute('class') || el.tagName;
    cls[c] = (cls[c] || 0) + 1;
  }
  return JSON.stringify(Object.fromEntries(Object.entries(cls).filter(([k, v]) => v > 0 && /rect|background|bar|path/i.test(k)).slice(0, 12)));
})()
