(async () => {
  const H = document.documentElement.scrollHeight;
  for (let y = 0; y <= H; y += 700) {
    window.scrollTo(0, y);
    await new Promise(r => setTimeout(r, 220));
  }
  await new Promise(r => setTimeout(r, 500));
  window.scrollTo(0, 0);
  await new Promise(r => setTimeout(r, 300));
  return 'scrolled ' + H;
})()
