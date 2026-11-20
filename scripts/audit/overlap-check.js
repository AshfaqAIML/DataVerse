(() => {
  const header = document.querySelector('header');
  const hr = header.getBoundingClientRect();
  const main = document.querySelector('main');
  const first = main ? main.firstElementChild : null;
  const fr = first ? first.getBoundingClientRect() : null;
  // also check the greeting hero card
  const hero = [...document.querySelectorAll('main h1, main h2, main [class*=greeting]')][0];
  const heroRect = hero ? hero.getBoundingClientRect() : null;
  return JSON.stringify({
    headerBottom: Math.round(hr.bottom),
    mainFirstTop: fr ? Math.round(fr.top) : null,
    overlap: fr ? (hr.bottom > fr.top ? Math.round(hr.bottom - fr.top) + 'px OVERLAP' : 'none') : 'n/a',
    heroTop: heroRect ? Math.round(heroRect.top) : null,
    scrollY: window.scrollY,
  });
})()
