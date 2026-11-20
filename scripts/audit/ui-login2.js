(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let dlg = document.querySelector('[role=dialog]');
  if (!dlg) {
    const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Sign in');
    if (!b) return 'no-signin-button';
    b.click(); await sleep(900);
    dlg = document.querySelector('[role=dialog]');
    if (!dlg) return 'dialog-did-not-open';
  }
  const em = dlg.querySelector('input[type=email]');
  const pw = dlg.querySelector('input[type=password]');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(em, 'student@dataverse.academy'); em.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(pw, 'Student123!'); pw.dispatchEvent(new Event('input', { bubbles: true }));
  await sleep(250);
  dlg.querySelector('form').requestSubmit();
  await sleep(3000);
  return JSON.stringify({ priya: document.body.textContent.includes('Priya'), dialogGone: !document.querySelector('[role=dialog]') });
})()
