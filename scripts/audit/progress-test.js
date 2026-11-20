(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const main = () => (document.querySelector('main') || document.body).textContent.replace(/\s+/g, ' ');
  const before = main();
  const btn = [...document.querySelectorAll('button')].find(b => /mark.*(complete|finished)|complete this lesson|mark complete/i.test(b.textContent));
  if (!btn) return JSON.stringify({ ok: false, step: 'find-btn', tail: before.slice(-200) });
  btn.click();
  await sleep(2200);
  const after = main();
  const changed = /completed|recorded|next lesson/i.test(after);
  return JSON.stringify({ ok: changed, before: btn.textContent.trim(), tail: after.slice(-260) });
})()
