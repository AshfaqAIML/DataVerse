import os, sys
from PIL import Image
src = "scripts/audit/shots"; dst = "scripts/audit/review"
os.makedirs(dst, exist_ok=True)
def save(im, name, w=680, q=62):
    h = int(im.height * w / im.width)
    im.convert("RGB").resize((w, h), Image.LANCZOS).save(os.path.join(dst, name + ".jpg"), "JPEG", quality=q)
    print(name, os.path.getsize(os.path.join(dst, name + ".jpg"))//1024, "KB")
def top(name, px=1500):
    im = Image.open(os.path.join(src, name + ".png")); save(im.crop((0, 0, im.width, min(px, im.height))), name + "-top")
def mid(name, frac=0.45, px=1500):
    im = Image.open(os.path.join(src, name + ".png"))
    y = int(im.height * frac)
    save(im.crop((0, min(y, max(0, im.height - px)), im.width, min(y + px, im.height))), name + "-mid")
for n in sys.argv[1:]:
    top(n); mid(n)
