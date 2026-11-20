(() => {
  const body = document.body.textContent.replace(/\s+/g, ' ');
  const idx = body.search(/postgres|wasm|engine|shop|database/i);
  const editors = [...document.querySelectorAll('textarea, [contenteditable]')].length;
  const runBtn = [...document.querySelectorAll('button')].filter(b => /run/i.test(b.textContent)).map(b => b.textContent.trim().replace(/\s+/g, ' '));
  const status = [...document.querySelectorAll('[class*=status], [class*=banner], [role=status]')].map(e => e.textContent.trim().slice(0, 90)).filter(Boolean);
  return JSON.stringify({ context: body.slice(Math.max(0, idx - 40), idx + 160), editors, runBtn, status: status.slice(0, 4) });
})()
