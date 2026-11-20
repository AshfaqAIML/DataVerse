(() => {
  const H = document.documentElement.scrollHeight;
  const t = document.body.textContent.replace(/\s+/g, ' ').slice(0, 160);
  const footer = !!document.querySelector('footer');
  return JSON.stringify({ url: location.hash, h: H, footer, head: t });
})()
