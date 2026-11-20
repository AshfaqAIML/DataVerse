import os, sys
from PIL import Image
src = "scripts/audit/shots"; dst = "scripts/audit/review"
os.makedirs(dst, exist_ok=True)
names = sys.argv[1:]
for n in names:
    p = os.path.join(src, n + ".png")
    if not os.path.exists(p): print("MISSING", n); continue
    im = Image.open(p)
    w = 680
    h = int(im.height * w / im.width)
    im = im.convert("RGB").resize((w, h), Image.LANCZOS)
    # split very tall pages into top part + note
    out = os.path.join(dst, n + ".jpg")
    im.save(out, "JPEG", quality=62)
    print(n, im.size, os.path.getsize(out)//1024, "KB")
