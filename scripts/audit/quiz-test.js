(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clickBtn = (re) => {
    const b = [...document.querySelectorAll('button')].find(x => re.test(x.textContent.trim().replace(/\s+/g, ' ')));
    if (b) { b.click(); return true; }
    return false;
  };
  // 1. Begin
  if (!clickBtn(/begin the checkpoint|begin/i)) return JSON.stringify({ ok: false, step: 'begin', body: document.body.textContent.replace(/\s+/g, ' ').slice(0, 180) });
  await sleep(1200);
  // 2. Answer all questions: click the first option of each, then advance
  let answered = 0;
  for (let i = 0; i < 6; i++) {
    const opts = [...document.querySelectorAll('button')].filter(x => /option|choice/i.test(x.className) || x.querySelector('input[type=radio]') || /^[A-D][). ]/i.test(x.textContent.trim()));
    const optBtns = opts.length ? opts : [...document.querySelectorAll('label')];
    if (optBtns.length) { (optBtns[0]).click(); answered++; await sleep(350); }
    const next = [...document.querySelectorAll('button')].find(x => /^(next|submit|check|answer|continue)/i.test(x.textContent.trim()) && !x.disabled);
    if (!next) break;
    next.click();
    await sleep(700);
    const done = /passed|failed|result|your score|review/i.test(document.body.textContent);
    if (done && !/question \d of/i.test(document.body.textContent)) break;
  }
  await sleep(1000);
  const t = document.body.textContent.replace(/\s+/g, ' ');
  const result = t.match(/(passed|failed)[^.]{0,60}|your score[^.]{0,40}|\d+ of \d+ correct/i);
  return JSON.stringify({ ok: answered > 0, answered, result: result ? result[0] : t.slice(t.length / 2, t.length / 2 + 140) });
})()
