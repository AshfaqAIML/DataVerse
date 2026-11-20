(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const t0 = Date.now();
  // wait for the engine banner to report ready (or timeout 60s)
  let readyText = null;
  while (Date.now() - t0 < 60000) {
    const t = document.body.textContent;
    if (/ready|loaded|running/i.test(t) && !/starting/i.test(t)) { readyText = 'ready'; break; }
    await sleep(2000);
  }
  const runBtn = [...document.querySelectorAll('button')].find(b => /^run/i.test(b.textContent.trim()) || /run/i.test(b.textContent.trim()));
  if (!runBtn) return JSON.stringify({ ok: false, step: 'find-run', readyText, ms: Date.now() - t0 });
  runBtn.click();
  const t1 = Date.now();
  let out = null;
  while (Date.now() - t1 < 45000) {
    await sleep(2000);
    const t = document.body.textContent;
    if (/\d+\s*(rows?|row)|products?|customers?|orders?/i.test(t) && /select/i.test(document.querySelector('pre, textarea, [class*=editor]')?.textContent || '')) {
      const tbl = document.querySelector('table');
      if (tbl && tbl.rows.length > 1) { out = { rows: tbl.rows.length, head: tbl.rows[0].textContent.trim().slice(0, 80) }; break; }
    }
  }
  return JSON.stringify({ ok: !!out, readyText, ms: Date.now() - t0, result: out });
})()
