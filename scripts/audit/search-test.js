(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // open the search palette via the ⌘K trigger
  const trig = [...document.querySelectorAll('button')].find(b => /search/i.test(b.getAttribute('aria-label') || '') || /Search…/.test(b.textContent));
  if (!trig) return JSON.stringify({ ok: false, step: 'trigger' });
  trig.click();
  await sleep(700);
  const input = document.querySelector('[role=dialog] input, input[placeholder*=Search i], [cmdk-input], input[type=search]');
  if (!input) return JSON.stringify({ ok: false, step: 'input', dlg: !!document.querySelector('[role=dialog]') });
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'variable');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(1600);
  const dlg = document.querySelector('[role=dialog]') || document.body;
  const hits = [...dlg.querySelectorAll('a, button, [role=option], li')].map(e => e.textContent.trim().replace(/\s+/g, ' ')).filter(t => t.length > 8 && /variable/i.test(t)).slice(0, 5);
  return JSON.stringify({ ok: hits.length > 0, step: 'results', hits });
})()
