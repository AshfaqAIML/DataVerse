(() => {
  const tbl = document.querySelector('table');
  const banner = [...document.querySelectorAll('div,p,span')].map(e => e.textContent).find(t => /postgres|engine|database|ready|loading/i.test(t)) || '';
  return JSON.stringify({ hasTable: !!tbl, rows: tbl ? tbl.rows.length : 0, head: tbl ? tbl.rows[0]?.textContent.trim().slice(0,80) : null, banner: banner.trim().slice(0, 100) });
})()
