(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const main = () => (document.querySelector('main') || document.body).textContent.replace(/\s+/g, ' ');
  const btn = [...(document.querySelector('main')||document.body).querySelectorAll('button')].find(b => /submit for grading/i.test(b.textContent));
  if (btn) { btn.click(); }
  await sleep(2500);
  const t = main();
  return JSON.stringify({ clicked: !!btn, tail: t.slice(-500) });
})()
