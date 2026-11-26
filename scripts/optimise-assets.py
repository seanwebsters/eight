"""Convert raw generated JPEGs into web-ready WebP files in public/art/.
Usage: python3 scripts/optimise-assets.py raw-assets"""
import glob, os, sys
from PIL import Image
src = sys.argv[1] if len(sys.argv) > 1 else "raw-assets"
out = os.path.join(os.path.dirname(__file__), "..", "public", "art")
os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, "*.jpg"))):
    im = Image.open(f).convert("RGB")
    w = 1600
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    name = os.path.splitext(os.path.basename(f))[0]
    im.save(os.path.join(out, name + ".webp"), "WEBP", quality=74, method=6)
    print(name, os.path.getsize(os.path.join(out, name + ".webp")) // 1024, "KB")
