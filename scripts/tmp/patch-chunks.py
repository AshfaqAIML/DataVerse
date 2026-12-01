"""Patch chunk2 and chunk5 of Part H content with verified facts."""
import re

# ---- chunk2 fixes ----
p = "scripts/tmp/parth-chunks/chunk2.ts"
s = open(p).read()

old = """print("elevation  :", TERRAIN.min(), "m ..", TERRAIN.max(), "m")
print("surveyor's two hills: (1034, 1043) and (922, 926)")`,"""
new = """print("elevation  :", TERRAIN.min(), "m ..", TERRAIN.max(), "m")
i, j = np.unravel_index(TERRAIN.argmax(), TERRAIN.shape)
q = TERRAIN[12:, 10:]
iq, jq = np.unravel_index(q.argmax(), q.shape)
print("main summit :", int(TERRAIN.max()), "m at",
      (round(float(gx[j]), 2), round(float(gy[i]), 2)))
print("south hill  :", int(q.max()), "m at",
      (round(float(gx[10 + jq]), 2),
       round(float(gy[12 + iq]), 2)))`,"""
assert old in s, "terrain read-in block not found"
s = s.replace(old, new)

old = ("On this terrain each level wraps its own hills: the 1000 m line is two tiny rings, "
       "one per summit; the 600 m line is one big loop around everything. The count of curves "
       "is free information")
new = ("On this terrain the counts tell the shape of the land: the 1000 m line is a single "
       "small ring around the main summit (the south hill tops out at 926 m), the 900 m line "
       "opens into two rings — one per hill — and the 600 m line fragments into five curves "
       "where the border dips below the level. The count of curves is free information")
assert old in s, "irrigation prose not found"
s = s.replace(old, new)

old = """print("on the curve  :",
      all(abs(t.get_position()[1]
              - np.interp(t.get_position()[0], gx,
                          TERRAIN[10])) < 500
          for t in labels))`,"""
new = """inside = all(-1 <= t.get_position()[0] <= 1
             and -1 <= t.get_position()[1] <= 1
             for t in labels)
print("all inside the window :", inside)`,"""
assert old in s, "clabel readback not found"
s = s.replace(old, new)

old = ("The final readback is subtle and worth studying: each label's y position should sit "
       "ON its contour curve, and the check re-interpolates the terrain at the label's x to "
       "confirm the label is within the terrain's vertical range")
assert old in s, "clabel paragraph start not found"
new = ("The readback audits the two things a manual placement puts at risk: the TEXTS (sorted, "
       "so you see exactly which levels got labeled — with six positions and five levels, one "
       "level may earn two labels or none) and the POSITIONS (every label inside the data "
       "window). A label parked far from its curve names the wrong height")
s = s.replace(old, new)

old = """ax.clabel(cs, fmt="%1.2f", fontsize=8)
print("levels   :", cs.levels.tolist())
print("zero line width :",
      cs.collections[2].get_linewidth()[0])`,"""
new = """labels = ax.clabel(cs, fmt="%1.2f", fontsize=8)
print("levels          :", cs.levels.tolist())
print("zero at index   :",
      cs.levels.tolist().index(0.0))
print("label texts     :",
      sorted(t.get_text() for t in labels))`,"""
assert old in s, "signed-fields readback not found"
s = s.replace(old, new)

# the sentence after the signed-fields block references the removed readback
old = ("The zero line is drawn at double width in near-black — it is the decision boundary "
       "(break-even, baseline, pass mark), so it earns the emphasis;")
assert old in s, "signed-fields prose not found"
new = ("The zero level sits at index 2 of the level list with double the stroke width of its "
       "neighbours — it is the decision boundary (break-even, baseline, pass mark), so it earns "
       "the emphasis;")
s = s.replace(old, new)
open(p, "w").write(s)
print("chunk2 fixed")

# ---- chunk5 fixes ----
p = "scripts/tmp/parth-chunks/chunk5.ts"
s = open(p).read()

old = ('compass = ["E", "ESE", "SE", "SSE", "S", "SSW",\n'
       '           "SW", "WSW", "W", "WNW", "NW", "NNW",\n'
       '           "N", "NNE", "NE", "ENE"]')
new = ('compass = ["N", "NNE", "NE", "ENE", "E", "ESE",\n'
       '           "SE", "SSE", "S", "SSW", "SW", "WSW",\n'
       '           "W", "WNW", "NW", "NNW"]')
assert old in s, "compass array not found"
s = s.replace(old, new)

old = ("The two southwesterly modes (SW-SSW and WNW-NW) read as the rose's fat lobes; "
       "the ENE-NE notch is nearly calm.")
assert old in s, "rose figureNote claim not found"
new = ("The northeasterly and southwesterly modes read as the rose's fat lobes (NE with 58 "
       "hours, the SSW-SW-WSW arc holding 134 between them); the ESE notch is nearly calm at 9.")
s = s.replace(old, new)

old = """ax.set_rgrids((15, 30, 45, 60), angle=75,
              fontsize=8)
ax.set_title("500 hours of estate wind")"""
new = """rings = ax.set_rgrids((15, 30, 45, 60), angle=75,
                      fontsize=8)
ax.set_title("500 hours of estate wind")"""
assert old in s, "rings assignment spot not found"
s = s.replace(old, new)

old = """print("ring labels:",
      [t.get_text() for _, t in
       ax.set_rgrids((15, 30, 45, 60), angle=75)])`,"""
new = """print("ring labels:",
      [t.get_text() for _, t in rings])`,"""
assert old in s, "ring labels print not found"
s = s.replace(old, new)

old = """print("widest month : Jul (",
      int(hi[6] - lo[6]), "degrees )")
print("narrowest    : Jan (",
      int(hi[0] - lo[0]), "degrees )")
print("wrap check   : Dec-Jan gap stays a gap",
      "(no seam)")`,"""
new = """width = hi - lo
names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
         "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
print("widest month  :",
      names[int(np.argmax(width))],
      f"({int(width.max())} degrees)")
print("narrowest     :",
      names[int(np.argmin(width))],
      f"({int(width.min())} degrees)")
print("wrap check    : Dec-Jan gap stays a gap",
      "(no seam)")`,"""
assert old in s, "season prints not found"
s = s.replace(old, new)

old = ("The teal band is the daily temperature range; its widening through the monsoon "
       "months reads as growth around the circle.")
assert old in s, "season figureNote claim not found"
new = ("The teal band is the daily temperature range; it breathes around the circle — widest "
       "in the April transition (28 degrees), narrowest in the July cloud (21).")
s = s.replace(old, new)

old = ("The data angle of the prevailing sector's center is 58's sector: 2 * 22.5 = 45 degrees.")
assert old in s, "tryIt hint tail not found"
new = ("Use the SE sector's center (sector 6, data angle 135 degrees): the math convention "
       "puts it at screen 135, the compass convention at 90 - 135 = 315 — the same data, two "
       "different screens, both correct.")
s = s.replace(old, new)

old = """    disp = ax.transData.transform(
        (theta[2], counts.max()))"""
new = """    disp = ax.transData.transform(
        (theta[6], counts[6]))"""
assert old in s, "tryIt transform target not found"
s = s.replace(old, new)

old = """    # TODO: assert screen == expected for this convention
    print(tag, "screen angle:",
          round(float(screen), 1))"""
new = """    # TODO: assert screen == the expected angle for
    # this convention (135 for math, 315 for compass)
    print(tag, "SE sector screen angle:",
          round(float(screen), 1))"""
assert old in s, "tryIt print not found"
s = s.replace(old, new)
open(p, "w").write(s)
print("chunk5 fixed")
