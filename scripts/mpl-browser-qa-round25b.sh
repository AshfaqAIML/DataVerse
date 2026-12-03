#!/usr/bin/env bash
# Round 25 Matplotlib Part M browser QA — part B: exercise auto-grading,
# assessment, the 23rd lab preset, the mp-58 statistical animDemo, and
# a tryIt run. Run soon after freeing memory (dev server killed).
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round25
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3126
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa25-server.log 2>&1 &

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code"
[ "$code" != "200" ] && { tail -5 /tmp/mpl-qa25-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

# --- 1. exercise auto-grading end-to-end (mpm-b1) ------------------------
agent-browser open "http://127.0.0.1:$PORT/?fresh=25b#/matplotlib/lesson/mp-56" >/dev/null 2>&1
sleep 4
echo "--- exercise mpm-b1: reveal solution, type, run, check ---"
# find the exercise panel: reveal the worked solution first
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find(x => /show solution|reveal/i.test(x.textContent || ''));
  if (!b) return 'NO REVEAL BUTTON';
  b.click();
  return 'solution revealed';
})()" 2>/dev/null
sleep 1
# copy the solution text into the exercise editor, run it, then Check
agent-browser eval "
(() => {
  const sol = [...document.querySelectorAll('pre, code')].map(e => e.textContent || '');
  const candidate = sol.find(t => t.includes('log after construction'));
  if (!candidate) return 'SOLUTION TEXT NOT FOUND';
  const tas = [...document.querySelectorAll('textarea')];
  const ta = tas.find(t => (t.value || '').includes('TODO')) || tas[0];
  if (!ta) return 'NO EDITOR';
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, candidate);
  ta.dispatchEvent(new Event('input', {bubbles: true}));
  return 'solution typed (' + candidate.length + ' chars)';
})()" 2>/dev/null
# run it (engine boot) then press Check
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'run clicked';
})()" 2>/dev/null
for i in $(seq 1 45); do
  out=$(agent-browser eval "
    (() => {
      const boxes = [...document.querySelectorAll('pre, div')];
      const done = boxes.some(e => (e.textContent || '').includes('update calls           : [0, 1, 2, 3, 4, 5]'));
      return done ? 'ran' : 'no';
    })()" 2>/dev/null | tr -d '\n');
  [ "$out" = "ran" ] && break
  sleep 2
done
echo "exercise solution ran: $out (after ~$((i*2))s)"
agent-browser screenshot "$OUT/18-exercise-ran.png" >/dev/null 2>&1
echo "captured 18-exercise-ran"
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find(x => /^Check$/.test((x.textContent || '').trim()));
  if (!b) return 'NO CHECK BUTTON';
  b.click();
  return 'check clicked';
})()" 2>/dev/null
for i in $(seq 1 30); do
  solved=$(agent-browser eval "
    (() => document.body.innerText.includes('Output matches — solved!'))()" 2>/dev/null | tr -d '\n');
  [ "$solved" = "true" ] && break
  sleep 2
done
echo "exercise auto-graded SOLVED: $solved"
agent-browser screenshot "$OUT/19-exercise-solved.png" >/dev/null 2>&1
echo "captured 19-exercise-solved"

# --- 2. assessment: answer all 8 correctly, submit ------------------------
go "#/matplotlib/part/M"
sleep 3
echo "--- assessment: 8 questions, answered correctly ---"
for q in $(seq 1 8); do
  agent-browser eval "
  (() => {
    // the assessment card is the last quiz-style section on the part page
    const cards = [...document.querySelectorAll('section, div')].filter(e => e.querySelector('button'));
    const card = cards.find(e => /mpm-as-$q\b/.test(e.querySelector('[id*=mpm-as]').id || e.id || ''));
    const scope = card || document;
    const opts = [...scope.querySelectorAll('button, label')].filter(el => /mpm-as-$q/.test(el.htmlFor || el.getAttribute('aria-labelledby') || '') || (el.textContent || '').length > 0);
    return 'scope-' + (opts.length);
  })()" >/dev/null 2>&1 || true
  # simpler: click the FIRST option button of question q (the correct answer is
  # always written FIRST in this course's assessment data)
  agent-browser eval "
  (() => {
    const label = document.querySelector('label[for^=\"mpm-as-$q\"], input[id^=\"mpm-as-$q\"]');
    const group = label ? label.closest('div, section') : null;
    const buttons = (group || document).querySelectorAll('button');
    const answer = [...buttons].find(b => (b.textContent || '').trim().length > 10);
    if (answer) { answer.click(); return 'q$q answered'; }
    return 'q$q NO ANSWER BUTTON';
  })()" 2>/dev/null
  sleep 0.5
done
sleep 1
agent-browser screenshot "$OUT/20-assessment-answered.png" >/dev/null 2>&1
echo "captured 20-assessment-answered"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /submit|finish|score/i.test(x.textContent || ''));
  if (!b) return 'NO SUBMIT';
  b.click();
  return 'submitted';
})()" 2>/dev/null
sleep 2
agent-browser screenshot "$OUT/21-assessment-score.png" >/dev/null 2>&1
echo "captured 21-assessment-score"
agent-browser eval "
(() => {
  const t = document.body.innerText;
  const m = t.match(/(\\d+)\\s*\\/\\s*8/) || t.match(/score[^\\n]*?(\\d+)/i);
  return 'score text: ' + (m ? m[0] : 'not found');
})()" 2>/dev/null

# --- 3. the 23rd lab preset: animation workbench --------------------------
go "#/matplotlib/lab"
sleep 3
echo "--- lab: selecting the animation-frames preset ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('button')];
  const c = cards.find(x => /frames you can inspect/i.test(x.textContent || ''));
  if (!c) return 'PRESET CARD NOT FOUND';
  c.click();
  return 'preset selected';
})()" 2>/dev/null
sleep 1
agent-browser screenshot "$OUT/22-lab-preset.png" >/dev/null 2>&1
echo "captured 22-lab-preset"
# verify the editor carries the animation program
agent-browser eval "
(() => {
  const ta = document.querySelector('textarea');
  const has = ta && ta.value.includes('FuncAnimation') && ta.value.includes('__anim_frames__');
  return 'editor has animation program: ' + !!has;
})()" 2>/dev/null
# run it and wait for the frame viewer inside the playground
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  b && b.click();
  return b ? 'lab run clicked' : 'no run';
})()" 2>/dev/null
for i in $(seq 1 45); do
  found=$(agent-browser eval "!!document.querySelector('[aria-label*=\"Frame selector\"]')" 2>/dev/null | tr -d '\n')
  [ "$found" = "true" ] && break
  sleep 2
done
echo "lab frame viewer after ~$((i*2))s: $found"
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  const lbl = [...document.querySelectorAll('figcaption span')].map(e => e.textContent).join(' | ');
  return JSON.stringify({frames: s && s.max, label: lbl});
})()" 2>/dev/null | head -c 250; echo
agent-browser screenshot "$OUT/23-lab-frames.png" >/dev/null 2>&1
echo "captured 23-lab-frames"

# --- 4. mp-58 statistical animDemo + stepping ------------------------------
go "#/matplotlib/lesson/mp-58"
sleep 3
echo "--- mp-58: the observatory animDemo ---"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Run this animation/.test(x.textContent || ''));
  b && b.click();
  return b ? 'clicked' : 'missing';
})()" 2>/dev/null
for i in $(seq 1 50); do
  found=$(agent-browser eval "!!document.querySelector('[aria-label*=\"Frame selector\"]')" 2>/dev/null | tr -d '\n')
  [ "$found" = "true" ] && break
  sleep 2
done
echo "observatory viewer after ~$((i*2))s: $found"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Run this animation/.test(x.textContent || ''));
  const box = b ? b.closest('section') : null;
  const s = box && box.querySelector('[aria-label*=\"Frame selector\"]');
  return s ? JSON.stringify({frames: s.max}) : 'no slider in demo section';
})()" 2>/dev/null
agent-browser screenshot "$OUT/24-mp58-observatory.png" >/dev/null 2>&1
echo "captured 24-mp58-observatory"

# --- 5. tryIt: the statistical dials --------------------------------------
echo "--- tryIt (mp-58 dials): run the starter ---"
agent-browser eval "
(() => {
  const tas = [...document.querySelectorAll('textarea')];
  const ta = tas.find(t => (t.value || '').includes('SHIFT_AT'));
  if (!ta) return 'NO TRYIT EDITOR';
  const b = ta.closest('div').querySelector('button');
  const runBtn = [...document.querySelectorAll('button')].filter(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim())).pop();
  runBtn && runBtn.click();
  return 'tryIt run clicked';
})()" 2>/dev/null
for i in $(seq 1 50); do
  out=$(agent-browser eval "document.body.innerText.includes('window W         : 8')" 2>/dev/null | tr -d '\n')
  [ "$out" = "true" ] && break
  sleep 2
done
echo "tryIt ran: $out (after ~$((i*2))s)"
agent-browser screenshot "$OUT/25-tryit-mp58.png" >/dev/null 2>&1
echo "captured 25-tryit-mp58"

echo "--- page errors ---"
agent-browser errors 2>&1 | tail -5 || true

echo "--- QA part B done; captures so far: $(ls "$OUT" | wc -l) ---"
