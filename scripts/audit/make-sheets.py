#!/usr/bin/env python3
"""Stitch final-audit screenshots into labeled contact sheets for visual review."""
import os
from PIL import Image, ImageDraw, ImageFont

SRC = "/home/z/my-project/scratch/final-audit"
OUT = "/home/z/my-project/scratch/final-audit/sheets"
os.makedirs(OUT, exist_ok=True)

FONT = None
for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
          "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
    if os.path.exists(p):
        FONT = ImageFont.truetype(p, 22)
        break

def sheet(name, files, cols=2, target_h=620):
    """files: list of (label, path)"""
    tiles = []
    for label, path in files:
        if not os.path.exists(path):
            continue
        im = Image.open(path).convert("RGB")
        w = int(im.width * target_h / im.height)
        im = im.resize((w, target_h), Image.LANCZOS)
        tiles.append((label, im))
    if not tiles:
        return
    rows = (len(tiles) + cols - 1) // cols
    tile_w = max(t[1].width for t in tiles) + 16
    tile_h = target_h + 44
    canvas = Image.new("RGB", (cols * tile_w + 16, rows * tile_h + 16), (24, 24, 28))
    d = ImageDraw.Draw(canvas)
    for i, (label, im) in enumerate(tiles):
        r, c = divmod(i, cols)
        x = 16 + c * tile_w
        y = 16 + r * tile_h
        d.text((x, y + 6), label, fill=(255, 220, 120), font=FONT)
        canvas.paste(im, (x, y + 36))
    canvas.save(os.path.join(OUT, name), quality=82)
    print("sheet", name, canvas.size)

V = {"d": (1440, 900), "t": (834, 1112), "m": (390, 844), "s": (360, 740)}

def f(label, theme, vp):
    return os.path.join(SRC, f"{label}-{theme}-{vp}.png")

# Sheet 1: home across viewports light + dark desktop
sheet("01-home.jpg", [
    ("home light desktop", f("home", "light", "d")),
    ("home dark desktop", f("home", "dark", "d")),
    ("home light tablet", f("home", "light", "t")),
    ("home light mobile", f("home", "light", "m")),
    ("home light small", f("home", "light", "s")),
    ("home dark mobile", f("home", "dark", "m")),
], cols=3, target_h=430)

# Sheet 2: lesson readers desktop
sheet("02-lessons-desktop.jpg", [
    ("python lesson light", f("python-lesson", "light", "d")),
    ("python lesson dark", f("python-lesson", "dark", "d")),
    ("math lesson light", f("math-lesson", "light", "d")),
    ("math lesson dark", f("math-lesson", "dark", "d")),
    ("sql lesson light", f("sql-lesson", "light", "d")),
    ("classical lesson light", f("classical-lesson", "light", "d")),
], cols=3, target_h=430)

# Sheet 3: lesson readers mobile
sheet("03-lessons-mobile.jpg", [
    ("python m", f("python-lesson", "light", "m")),
    ("python m dark", f("python-lesson", "dark", "m")),
    ("math m", f("math-lesson", "light", "m")),
    ("math m dark", f("math-lesson", "dark", "m")),
    ("sql m", f("sql-lesson", "light", "m")),
    ("classical m", f("classical-lesson", "light", "m")),
    ("numpy m", f("numpy-lesson", "light", "m")),
    ("study m", f("study", "light", "m")),
], cols=4, target_h=380)

# Sheet 4: student app desktop
sheet("04-app-desktop.jpg", [
    ("dashboard light", f("dashboard", "light", "d")),
    ("dashboard dark", f("dashboard", "dark", "d")),
    ("assessments light", f("assessments", "light", "d")),
    ("tutor dark", f("tutor", "dark", "d")),
], cols=2, target_h=430)

# Sheet 5: labs + playground + sql-lab + viz
sheet("05-labs.jpg", [
    ("labs hub light", f("labs", "light", "d")),
    ("lab python light", f("lab-python", "light", "d")),
    ("lab sql dark", f("lab-sql", "dark", "d")),
    ("playground light", f("playground", "light", "d")),
    ("sql-lab light", f("sql-lab", "light", "d")),
    ("viz home light", f("dataviz-home", "light", "d")),
], cols=3, target_h=430)

# Sheet 6: catalog surfaces
sheet("06-catalog.jpg", [
    ("explore light", f("explore", "light", "d")),
    ("roadmap light", f("roadmap", "light", "d")),
    ("school math light", f("school-math", "light", "d")),
    ("subject light", f("subject-math", "light", "d")),
    ("python home light", f("python-home", "light", "d")),
    ("math home dark", f("math-home", "dark", "d")),
], cols=3, target_h=430)

# Sheet 7: catalog mobile
sheet("07-catalog-mobile.jpg", [
    ("explore m", f("explore", "light", "m")),
    ("roadmap m", f("roadmap", "light", "m")),
    ("subject m", f("subject-math", "light", "m")),
    ("python home m", f("python-home", "light", "m")),
    ("labs m", f("labs", "light", "m")),
    ("lab python m", f("lab-python", "light", "m")),
    ("dashboard m", f("dashboard", "light", "m")),
    ("assessments m", f("assessments", "light", "m")),
], cols=4, target_h=380)

# Sheet 8: misc + placement + projects + career + numpy/classical homes
sheet("08-misc.jpg", [
    ("projects light", f("projects", "light", "d")),
    ("career light", f("career", "light", "d")),
    ("placement light", f("placement", "light", "d")),
    ("numpy home light", f("numpy-home", "light", "d")),
    ("classical home light", f("classical-home", "light", "d")),
    ("python part light", f("python-part", "light", "d")),
], cols=3, target_h=430)

print("done")
