(() => {
  const header = document.querySelector('header');
  const inner = header.querySelector(':scope > div');
  const ir = inner.getBoundingClientRect();
  const kids = [...inner.children].map(el => {
    const r = el.getBoundingClientRect();
    return { tag: el.tagName, cls: String(el.className).slice(0, 45), w: Math.round(r.width), right: Math.round(r.right) };
  });
  return JSON.stringify({ innerRight: Math.round(ir.right), innerW: Math.round(ir.width), kids }, null, 1);
})()
