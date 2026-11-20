(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Find the Run button in the playground
  const run = [...document.querySelectorAll('button')].find(b => /^run/i.test(b.textContent.trim()));
  if (!run) return JSON.stringify({ step: 'find-run', ok: false, buttons: [...document.querySelectorAll('button')].map(b => b.textContent.trim()).slice(0, 12) });
  run.click();
  // Wait for output to appear (pyodide boot can take up to ~40s)
  const t0 = Date.now();
  let out = null;
  while (Date.now() - t0 < 45000) {
    await sleep(1500);
    const pre = [...document.querySelectorAll('pre, code, [class*=output], [class*=terminal]')];
    const hit = pre.find(p => /hello|world|42|print/i.test(p.textContent) && p.textContent.trim().length > 3);
    if (hit) { out = hit.textContent.trim().slice(0, 120); break; }
  }
  return JSON.stringify({ step: 'run-python', ok: !!out, ms: Date.now() - t0, output: out });
})()
