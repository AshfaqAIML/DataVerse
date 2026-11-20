(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const main = () => (document.querySelector('main') || document.body).textContent.replace(/\s+/g, ' ');
  const optBtns = () => [...(document.querySelector('main')||document.body).querySelectorAll('button')].filter(b => /^[AB]/.test(b.textContent.trim()) && b.textContent.trim().length < 12);
  const prev = () => [...(document.querySelector('main')||document.body).querySelectorAll('button')].find(b => b.textContent.trim() === 'Previous' && !b.disabled);
  const submit = () => [...(document.querySelector('main')||document.body).querySelectorAll('button')].find(b => /unanswered/i.test(b.textContent) || /submit|results/i.test(b.textContent));
  const log = [];
  // We are on Q3. Answer A, then go back to Q2, Q1 and answer, then advance to submit.
  for (let q = 3; q >= 1; q--) {
    const opts = optBtns();
    if (opts.length) { opts[0].click(); log.push('q' + q + ':answered'); await sleep(400); }
    if (q > 1) { const p = prev(); if (p) { p.click(); log.push('prev'); await sleep(700); } }
  }
  // now on Q1 answered; advance Q1 -> Q2 -> Q3
  for (let i = 0; i < 3; i++) {
    const s = submit();
    if (s && !s.disabled && /submit|results|check/i.test(s.textContent)) { s.click(); log.push('submit'); break; }
    // click the advance button (may be "Next" or the unanswered counter acting as next)
    const adv = [...(document.querySelector('main')||document.body).querySelectorAll('button')].find(b => !b.disabled && /next|unanswered|question/i.test(b.textContent) && b.textContent.trim() !== 'Previous');
    if (adv) { adv.click(); log.push('adv:' + adv.textContent.trim().slice(0, 12)); await sleep(800); }
  }
  await sleep(1800);
  const t = main();
  return JSON.stringify({ log, result: t.match(/(passed|failed|score|correct|review|results|retake)/gi)?.slice(0, 10) || null, tail: t.slice(-350) });
})()
