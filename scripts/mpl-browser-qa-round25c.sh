#!/usr/bin/env bash
# Round 25 QA part C — the part-page interactions done properly:
# exercise mpm-b1 auto-grading end-to-end and the 8-question assessment.
set -u
cd /home/z/my-project
OUT=scratch/mpl-qa-round25
mkdir -p "$OUT"

PORT=3126
curl -s -o /dev/null -w "server: %{http_code}\n" "http://127.0.0.1:$PORT/" || {
  NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa25-server.log 2>&1 &
  for i in $(seq 1 30); do
    code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
    [ "$code" = "200" ] && break; sleep 1
  done
  echo "server started: $code"
}

agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=25c#/matplotlib/part/M" >/dev/null 2>&1
sleep 4

echo "--- open the Exercises tab ---"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Exercises$/.test((x.textContent || '').replace(/[0-9()]/g, '').trim()));
  if (!b) return 'NO TAB';
  b.click();
  return 'exercises tab opened';
})()" 2>/dev/null
sleep 2
agent-browser screenshot "$OUT/26-exercises-tab.png" >/dev/null 2>&1
echo "captured 26-exercises-tab"

echo "--- mpm-b1: reveal the worked solution ---"
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('section, div')].find(e =>
    (e.textContent || '').includes('mpm-b1') && e.querySelector('textarea'));
  if (!card) return 'NO CARD';
  const btn = [...card.querySelectorAll('button')].find(x => /Show the worked solution/i.test(x.textContent || ''));
  if (!btn) return 'NO REVEAL';
  btn.click();
  return 'revealed';
})()" 2>/dev/null
sleep 1
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('div')].find(e =>
    (e.textContent || '').includes('log after construction') && e.querySelector('textarea'));
  if (!card) return 'NO CARD WITH SOLUTION';
  const pres = [...card.querySelectorAll('pre')];
  const sol = pres.map(p => p.textContent || '').find(t => t.includes('log after construction'));
  if (!sol) return 'SOLUTION PRE NOT FOUND';
  const ta = card.querySelector('textarea');
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, sol.trimEnd());
  ta.dispatchEvent(new Event('input', {bubbles: true}));
  return 'solution typed (' + sol.length + ' chars)';
})()" 2>/dev/null
echo "--- run the solution in the browser engine ---"
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('div')].find(e =>
    (e.textContent || '').includes('mpm-b1') || (e.querySelector('textarea') && (e.querySelector('textarea').value || '').includes('log after construction')));
  const scope = card || document;
  const b = [...scope.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN BUTTON';
  b.click();
  return 'run clicked';
})()" 2>/dev/null
for i in $(seq 1 50); do
  out=$(agent-browser eval "
  (() => {
    const tas = [...document.querySelectorAll('textarea')];
    const ta = tas.find(t => (t.value || '').includes('log after construction'));
    const scope = ta ? ta.closest('div.rounded-xl, div.overflow-hidden') : null;
    const box = scope || document;
    return (box.textContent || '').includes('update calls           : [0, 1, 2, 3, 4, 5]') ? 'ran' : 'no';
  })()" 2>/dev/null | tr -d '\n')
  [ "$out" = "ran" ] && break
  sleep 2
done
echo "exercise solution output visible: $out (after ~$((i*2))s)"
agent-browser screenshot "$OUT/27-exercise-output.png" >/dev/null 2>&1
echo "captured 27-exercise-output"

echo "--- press Check ---"
agent-browser eval "
(() => {
  const tas = [...document.querySelectorAll('textarea')];
  const ta = tas.find(t => (t.value || '').includes('log after construction'));
  const scope = (ta && ta.closest('div.rounded-xl, div.overflow-hidden')) || document;
  const b = [...scope.querySelectorAll('button')].find(x => /^Check$/.test((x.textContent || '').trim()));
  if (!b) return 'NO CHECK BUTTON in scope; buttons: ' + [...scope.querySelectorAll('button')].map(x => (x.textContent||'').trim().slice(0,14)).slice(0,8).join(',');
  b.click();
  return 'check clicked';
})()" 2>/dev/null
for i in $(seq 1 20); do
  solved=$(agent-browser eval "document.body.innerText.includes('Output matches — solved!')" 2>/dev/null | tr -d '\n')
  [ "$solved" = "true" ] && break
  sleep 2
done
echo "exercise auto-graded SOLVED: $solved"
agent-browser screenshot "$OUT/28-exercise-solved.png" >/dev/null 2>&1
echo "captured 28-exercise-solved"

echo "--- assessment tab: answer all 8 (correct = first option) ---"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Assessment$/.test((x.textContent || '').replace(/[0-9()]/g, '').trim()));
  b && b.click();
  return b ? 'assessment tab opened' : 'NO TAB';
})()" 2>/dev/null
sleep 2
for q in $(seq 1 8); do
  agent-browser eval "
  (() => {
    const cards = [...document.querySelectorAll('div.rounded-xl')].filter(e => /mpm-as-$q/.test(e.id || '') || [...e.querySelectorAll('[id]')].some(c => (c.id || '').includes('mpm-as-$q')));
    const card = cards[0];
    if (!card) return 'q$q card not found';
    const btn = [...card.querySelectorAll('button')].find(b => (b.textContent || '').trim().length > 20 && !b.disabled);
    if (!btn) return 'q$q no option';
    btn.click();
    return 'q$q answered';
  })()" 2>/dev/null
  sleep 0.4
done
sleep 1
agent-browser screenshot "$OUT/29-assessment-answered.png" >/dev/null 2>&1
echo "captured 29-assessment-answered"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /submit/i.test(x.textContent || ''));
  if (!b) return 'NO SUBMIT';
  b.click();
  return 'submitted';
})()" 2>/dev/null
sleep 2
agent-browser screenshot "$OUT/30-assessment-score.png" >/dev/null 2>&1
echo "captured 30-assessment-score"
agent-browser eval "
(() => {
  const t = document.body.innerText;
  const m = t.match(/score[^\\n]{0,40}/i);
  return 'score text: ' + (m ? m[0] : 'not found');
})()" 2>/dev/null
echo "--- page errors ---"
agent-browser errors 2>&1 | tail -4 || true
echo "QA part C done"
