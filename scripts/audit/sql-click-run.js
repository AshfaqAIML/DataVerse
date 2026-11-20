(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const run = [...document.querySelectorAll('button')].find(b => b.textContent.replace(/\s+/g, '').startsWith('Run'));
  if (!run) return 'no-run-button';
  run.click();
  const t0 = Date.now();
  while (Date.now() - t0 < 40000) {
    await sleep(2500);
    const tbl = document.querySelector('table');
    if (tbl && tbl.rows.length > 1) return JSON.stringify({ ok: true, rows: tbl.rows.length, head: tbl.rows[0].textContent.trim().slice(0, 90), first: tbl.rows[1]?.textContent.trim().slice(0, 90) });
    const t = document.body.textContent;
    if (/error|failed/i.test(t) && Date.now() - t0 > 8000) return JSON.stringify({ ok: false, err: t.match(/.{0,80}(error|failed).{0,80}/i)?.[0] });
  }
  return JSON.stringify({ ok: false, timeout: true, body: document.body.textContent.replace(/\s+/g, ' ').slice(0, 200) });
})()
