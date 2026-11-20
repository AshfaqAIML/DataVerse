(() => {
  const t = document.body.textContent.replace(/\s+/g, ' ');
  return JSON.stringify({ h1: (document.querySelector('h1')||{}).textContent || null, start: t.slice(0, 260) });
})()
