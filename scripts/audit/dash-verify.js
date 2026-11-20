(() => {
  const t = document.body.textContent.replace(/\s+/g, ' ');
  const goalCopy = t.match(/Goal reached[^·]*·[^"]{0,40}/);
  const bars = document.querySelectorAll('.recharts-bar-rectangle, .recharts-bar-rectangle path, .recharts-bar-background').length;
  const bgTrack = document.querySelectorAll('.recharts-bar-background').length;
  const days = [...document.querySelectorAll('.recharts-xAxis .recharts-cartesian-axis-tick')].map(t => t.textContent);
  return JSON.stringify({ goalCopy: goalCopy ? goalCopy[0].slice(0, 60) : null, bars, bgTrack, days });
})()
