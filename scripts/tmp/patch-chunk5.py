"""chunk5 fixes only."""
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
