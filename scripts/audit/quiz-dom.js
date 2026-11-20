(() => {
  const main = document.querySelector('main') || document.body;
  const btns = [...main.querySelectorAll('button')].map(b => ({
    t: b.textContent.trim().replace(/\s+/g, ' ').slice(0, 40),
    disabled: b.disabled,
    cls: String(b.className).slice(0, 30)
  }));
  return JSON.stringify(btns, null, 0);
})()
