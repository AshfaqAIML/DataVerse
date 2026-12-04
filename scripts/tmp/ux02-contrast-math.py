#!/usr/bin/env python3
"""UX-02: exact WCAG 2.1 contrast math for UX-01 defect pairs (D1/D2/D3 + candidates)."""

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
    """alpha-blend fg over bg (both hex), like CSS opacity."""
    f, b = fg.lstrip('#'), bg.lstrip('#')
    out = ''.join(f'{round(int(f[i:i+2], 16) * alpha + int(b[i:i+2], 16) * (1 - alpha)):02X}' for i in (0, 2, 4))
    return f'#{out}'

def mix(hexc, pct, base):
    """color-mix(in srgb, hexc pct%, base)."""
    return blend(hexc, base, pct / 100.0)

AA = 4.5
def mark(r):
    return 'PASS' if r >= AA else 'FAIL'

# ---- theme surfaces ----
LIGHT = dict(canvas='#FAF9F7', surface='#FFFFFF', subtle='#F4F3EE', inset='#ECEAE2',
             ink='#1B1D24', ink2='#464954', ink3='#63667A', inv='#FBFAF8',
             primary='#4A4CC2')  # indigo-600
DARK = dict(canvas='#0B0D14', surface='#10131D', subtle='#161A27', inset='#1C2130',
            ink='#ECEDF4', ink2='#ADB2C4', ink3='#7E8397', inv='#0B0D14',
            primary='#8189DF')  # indigo-400 dark

print('=== D1a: roadmap pill "N stages" (11px) ===')
for name, T in (('light', LIGHT), ('dark', DARK)):
    eff = blend(T['inv'], T['primary'], 0.7)   # text inv at opacity .70 over primary
    print(f'  {name}: inv@0.70 on primary  {cr(eff, T["primary"]):.2f} {mark(cr(eff, T["primary"]))}   '
          f'full inv on primary {cr(T["inv"], T["primary"]):.2f} {mark(cr(T["inv"], T["primary"]))}   '
          f'ink2@0.70 on surface {cr(blend(T["ink2"], T["surface"], 0.7), T["surface"]):.2f} {mark(cr(blend(T["ink2"], T["surface"], 0.7), T["surface"]))}')

print('=== D1b: stage-duration chips text-ink-3 11px on bg-surface-inset ===')
for name, T in (('light', LIGHT), ('dark', DARK)):
    r = cr(T['ink3'], T['inset'])
    print(f'  {name}: ink3 on inset {r:.2f} {mark(r)}   ink2 on inset {cr(T["ink2"], T["inset"]):.2f} {mark(cr(T["ink2"], T["inset"]))}')

print('=== D2: mpl tb-accent = teal-500 #2A8C81 (no dark lift) ===')
TEAL = dict(t300='#6EC0B6', t400='#43A69A', t500='#2A8C81', t600='#22736A', t700='#1B5D57')
for name, T in (('light', LIGHT), ('dark', DARK)):
    surf = T['surface']
    chip_bg_l = mix(TEAL['t500'], 13, surf)
    print(f'  {name}: t500 on surface {cr(TEAL["t500"], surf):.2f} {mark(cr(TEAL["t500"], surf))} | '
          f't500 on 13% chip-bg {cr(TEAL["t500"], chip_bg_l):.2f} {mark(cr(TEAL["t500"], chip_bg_l))}')
# candidate lifts
for name, T, cand in (('light', LIGHT, TEAL['t600']), ('dark', DARK, '#4FC0B2')):
    chip_bg = mix(cand, 13, T['surface'])
    print(f'  FIX {name} {cand}: on surface {cr(cand, T["surface"]):.2f} {mark(cr(cand, T["surface"]))} | on 13% chip {cr(cand, chip_bg):.2f} {mark(cr(cand, chip_bg))} | on inset {cr(cand, T["inset"]):.2f} {mark(cr(cand, T["inset"]))}')

print('=== D2b: other course accents in BOTH themes (viz-N) ===')
VIZ_LIGHT = {'viz-1 #7B84DA': '#7B84DA', 'viz-2 #A483DE': '#A483DE', 'viz-5 #17A3BB': '#17A3BB',
             'viz-7 #3E78DA': '#3E78DA', 'viz-8 #C4A578': '#C4A578', 'viz-9 #2A8C81': '#2A8C81',
             'viz-10 #6EC0B6': '#6EC0B6'}
VIZ_DARK = {'viz-1 #8189DF': '#8189DF', 'viz-2 #A98BDF': '#A98BDF', 'viz-5 #57BDCE': '#57BDCE',
            'viz-7 #6FAEEA': '#6FAEEA', 'viz-8 #C4A578': '#C4A578', 'viz-9 #4FC492': '#4FC492',
            'viz-10 #6EC0B6': '#6EC0B6'}
for label, c in VIZ_LIGHT.items():
    r = cr(c, LIGHT['surface'])
    if r < AA:
        print(f'  LIGHT {label}: on surface {r:.2f} FAIL  (on 13% chip {cr(c, mix(c, 13, LIGHT["surface"])):.2f})')
for label, c in VIZ_DARK.items():
    r = cr(c, DARK['surface'])
    if r < AA:
        print(f'  DARK  {label}: on surface {r:.2f} FAIL  (on 13% chip {cr(c, mix(c, 13, DARK["surface"])):.2f})')
print('  (courses passing both themes are not listed)')

print('=== D3: lab counter chip 12px on bg-black/20 ===')
for name, T in (('light', LIGHT), ('dark', DARK)):
    chip_on_primary = blend('#000000', T['primary'], 0.2)   # active button: bg-primary + black/20
    r_act = cr(T['inv'], chip_on_primary)
    chip_on_surface = blend('#000000', T['surface'], 0.2)   # inactive: bg-surface + black/20
    r_ina = cr(T['ink3'], chip_on_surface)
    print(f'  {name}: active(inv on black20/primary) {r_act:.2f} {mark(r_act)} | inactive(ink3 on black20/surface) {r_ina:.2f} {mark(r_ina)}')

print('=== reader-rail muted labels (P8: ~3.7:1) ===')
for name, T in (('light', LIGHT), ('dark', DARK)):
    print(f'  {name}: ink3 on surface {cr(T["ink3"], T["surface"]):.2f} {mark(cr(T["ink3"], T["surface"]))} | ink3 on subtle {cr(T["ink3"], T["subtle"]):.2f} {mark(cr(T["ink3"], T["subtle"]))}')

print('=== ink-3 token on all surfaces (the platform-wide muted-text floor) ===')
for name, T in (('light', LIGHT), ('dark', DARK)):
    for s in ('canvas', 'surface', 'subtle', 'inset'):
        r = cr(T['ink3'], T[s])
        print(f'  {name} ink3 on {s}: {r:.2f} {mark(r)}')
