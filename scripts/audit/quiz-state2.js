(() => {
  const root = document.getElementById('__next') || document.querySelector('#root') || document.body;
  const main = document.querySelector('main');
  const t = (main || document.body).textContent.replace(/\s+/g, ' ');
  return JSON.stringify({ mainLen: t.length, start: t.slice(0, 400) });
})()
