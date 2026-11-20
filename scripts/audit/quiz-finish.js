(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const findOpt = (letter) => [...document.querySelectorAll('button')].find(x => x.textContent.replace(/\s+/g, ' ').trim().startsWith(letter + ' '));
  const main = () => (document.querySelector('main') || document.body).textContent.replace(/\s+/g, ' ');
  // answer current question (Q3): click option A ("True")
  const opt = findOpt('A') || findOpt('B');
  if (opt) { opt.click(); await sleep(400); }
  // find submit/next
  const act = [...document.querySelectorAll('button')].find(x => /^(submit|finish|check|see results?|next)/i.test(x.textContent.trim()));
  if (act) { act.click(); await sleep(1500); }
  const t = main();
  const m = t.match(/(passed|failed|score|correct|review|results)/gi);
  return JSON.stringify({ clicked: opt ? opt.textContent.trim() : null, action: act ? act.textContent.trim() : null, matches: m ? m.slice(0, 8) : null, tail: t.slice(-400) });
})()
