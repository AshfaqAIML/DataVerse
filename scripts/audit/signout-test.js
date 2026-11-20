(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const menu = document.querySelector('[data-account-menu] button');
  if (!menu) return 'no-account-button';
  menu.click(); await sleep(500);
  const out = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Sign out');
  if (!out) return 'no-signout-button';
  out.click();
  await sleep(3500); // page reloads after logout
  const signin = [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Sign in');
  const myDash = [...document.querySelectorAll('header button')].some(b => /My dashboard/.test(b.textContent));
  return JSON.stringify({ signedOutHeader: signin, redundantCtaGone: !myDash });
})()
