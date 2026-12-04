#!/usr/bin/env python3
"""UX-02: verify candidate replacement tokens pass AA everywhere they appear."""

def srgb(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lum(hexcolor):
    h = hexcolor.lstrip('#')
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b)

def cr(fg, bg):
    l1, l2 = lum(fg), lum(bg)
    if l1 < l2:
        l1, l2 = l2, l1
    return (l1 + 0.05) / (l2 + 0.05)

def blend(fg, bg, alpha):
    f, b = fg.lstrip('#'), bg.lstrip('#')
    return ''.join(f'{round(int(f[i:i+2], 16) * alpha + int(b[i:i+2], 16) * (1 - alpha)):02X}' for i in (0, 2, 4))

AA = 4.5
def ok(r):
    return 'PASS' if r >= AA else 'FAIL'

# ---------- Candidate 1: dark ink-3 lift (#7E8397 -> ?) ----------
print('== dark ink-3 candidates on dark surfaces ==')
DARK_SURF = dict(canvas='#0B0D14', surface='#10131D', subtle='#161A27', inset='#1C2130')
for cand in ('#858AA0', '#868BA1', '#888DA3', '#8A8FA5'):
    rs = {s: cr(cand, b) for s, b in DARK_SURF.items()}
    flag = all(v >= AA for v in rs.values())
    print(f'  {cand}: ' + ' '.join(f'{s}={v:.2f}' for s, v in rs.items()) + f'  -> {"ALL PASS" if flag else "no"}')
print(f'  current #7E8397: inset={cr("#7E8397", DARK_SURF["inset"]):.2f} (the D1b failure)')
print(f'  hierarchy check vs ink-2 #ADB2C4 on inset: {cr("#ADB2C4", DARK_SURF["inset"]):.2f} (stays clearly stronger)')

# ---------- Candidate 2: mpl accent ----------
print('\n== mpl reader accent ==')
LIGHT_SURF = dict(surface='#FFFFFF', subtle='#F4F3EE', inset='#ECEAE2')
for label, cand, surfs in (
    ('light teal-700 #1B5D57', '#1B5D57', LIGHT_SURF),
    ('light teal-600 #22736A', '#22736A', LIGHT_SURF),
    ('dark  teal-300 #6EC0B6', '#6EC0B6', DARK_SURF),
    ('dark  teal-400 #43A69A', '#43A69A', DARK_SURF),
):
    chip13 = blend(cand, surfs['surface'], 0.13)
    r_chip = cr(cand, chip13)
    rs = {s: cr(cand, b) for s, b in surfs.items()}
    print(f'  {label}: ' + ' '.join(f'{s}={v:.2f}' for s, v in rs.items()) + f'  13%chip={r_chip:.2f} ' + ok(r_chip))

# ---------- Candidate 3: D3 lab counter chip ----------
print('\n== D3 lab counter chip ==')
L_PRIMARY, D_PRIMARY = '#4A4CC2', '#8189DF'
L_INV, D_INV = '#FBFAF8', '#0B0D14'
L_INK2, D_INK2 = '#464954', '#ADB2C4'
chip = blend('#000000', L_PRIMARY, 0.2)
print(f'  active light  bg-black/20 + inv: {cr(L_INV, chip):.2f} {ok(cr(L_INV, chip))}')
for w in (0.15, 0.20, 0.25):
    chip = blend('#FFFFFF', D_PRIMARY, w)
    print(f'  active dark   bg-white/{int(w*100)} + ink-inverse: {cr(D_INV, chip):.2f} {ok(cr(D_INV, chip))}')
chip = blend('#000000', D_PRIMARY, 0.30)
print(f'  active dark   bg-black/30 + ink-inverse: {cr(D_INV, chip):.2f} {ok(cr(D_INV, chip))}')
print(f'  inactive light ink-2 on inset: {cr(L_INK2, "#ECEAE2"):.2f} {ok(cr(L_INK2, "#ECEAE2"))}')
print(f'  inactive dark  ink-2 on inset: {cr(D_INK2, "#1C2130"):.2f} {ok(cr(D_INK2, "#1C2130"))}')

# ---------- Verify D1a fix (no opacity) ----------
print('\n== D1a roadmap pill, opacity removed ==')
print(f'  light inv on primary: {cr(L_INV, L_PRIMARY):.2f} {ok(cr(L_INV, L_PRIMARY))}  | ink-2 on surface: {cr(L_INK2, "#FFFFFF"):.2f} {ok(cr(L_INK2, "#FFFFFF"))}')
print(f'  dark  inv on primary: {cr(D_INV, D_PRIMARY):.2f} {ok(cr(D_INV, D_PRIMARY))}  | ink-2 on surface: {cr(D_INK2, "#10131D"):.2f} {ok(cr(D_INK2, "#10131D"))}')
