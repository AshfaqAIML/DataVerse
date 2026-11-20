#!/bin/bash
cd /home/z/my-project
AB=agent-browser
run_check() { # theme
  $AB open "http://localhost:3000/#/course" > /dev/null 2>&1; sleep 3
  $AB eval "localStorage.setItem('theme','$1')" > /dev/null 2>&1; $AB reload > /dev/null 2>&1; sleep 3
  $AB eval "
(() => {
  function lum(c){ const m=c.match(/[\d.]+/g).map(Number); const f=v=>{v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4)}; return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2]); }
  function ratio(fg,bg){ const a=lum(fg),b=lum(bg); const [hi,lo]=a>b?[a,b]:[b,a]; return ((hi+0.05)/(lo+0.05)).toFixed(2); }
  function bgOf(el){ let e=el; while(e){ const c=getComputedStyle(e).backgroundColor; if(c && c!=='rgba(0, 0, 0, 0)' && c!=='transparent') return c; e=e.parentElement; } return 'rgb(255,255,255)'; }
  const results = {};
  const targets = {
    footerPara: 'footer p',
    footerLink: 'footer a, footer button',
    eyebrow: '.eyebrow',
    metaSmall: 'main [class*=text-ink-3]',
    subtitle: 'main p',
    placeholder: 'input::placeholder',
  };
  for (const [name, sel] of Object.entries(targets)) {
    const els = document.querySelectorAll(sel);
    let worst = null;
    for (const el of els) {
      const cs = getComputedStyle(el);
      let color = cs.color;
      if (name === 'placeholder') {
        // approximated by ink-3
      }
      const bg = bgOf(el);
      const r = parseFloat(ratio(color, bg));
      if (!worst || r < worst.r) worst = { r, color, bg, text: el.textContent.trim().slice(0,28) };
      if (worst.r < 2 && els.length > 3) break;
    }
    results[name] = worst;
  }
  return JSON.stringify(results);
})()" 2>/dev/null | tail -1
}
echo "=== LIGHT ==="; run_check light
echo; echo "=== DARK ==="; run_check dark
