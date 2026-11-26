"""Recolour the original midnight-blue EIGHT One renders to matte black with a soft moonlight emblem.
Usage: python3 scripts/recolour-device.py raw-assets
(Used when new renders could not be generated; see ASSETS.md.)"""
import sys, numpy as np
from PIL import Image, ImageFilter
src = sys.argv[1] if len(sys.argv) > 1 else 'raw-assets'
def blur(m, r):
    return np.array(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
for n in ['device_hero', 'device_pillow', 'device_case']:
    im = np.array(Image.open(f'{src}/{n}.jpg').convert('RGB')).astype(np.float32) / 255
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mx = im.max(-1); mn = im.min(-1); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    d = np.maximum(mx - mn, 1e-6)
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    bluish = blur(((h > 190) & (h < 300) & (s > 0.12)).astype(np.float32), 6)[..., None]
    glow = blur(((h > 235) & (h < 300) & (s > 0.25)).astype(np.float32) * np.clip((mx - 0.35) / 0.5, 0, 1), 1.5)
    neutral = np.stack([lum, lum, lum], -1) * np.array([1.03, 1.0, 0.96])
    out = neutral * 0.62 * bluish + (im * 0.5 + neutral * 0.5) * (1 - bluish)
    e = (glow ** 1.2)[..., None]
    out = out * (1 - e * 0.9) + np.array([0.86, 0.89, 0.97]) * np.clip(lum, 0.55, 1)[..., None] * e * 0.9
    o = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    o = o.resize((1600, round(o.height * 1600 / o.width)), Image.LANCZOS)
    o.save(f'public/art/{n}.webp', 'WEBP', quality=78, method=6)
