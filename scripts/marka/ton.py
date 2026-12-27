"""Bütün görsellerin ortak renk tonu: mor ve pembe gökyüzü sakinleşir, turuncular yumuşar, karanlıklar hafif sıcak kalır.
Projelerin hepsi aynı elden çıkmış gibi durur. acilis.py ve proje.py kullanır."""
import numpy as np
from PIL import Image
def ton(im, k=1.0):
    a = np.asarray(im.convert("RGB"), np.float32) / 255
    l = (a @ np.float32([.3, .59, .11]))[..., None]
    mx, mn = a.max(-1), a.min(-1); c = np.maximum(mx - mn, 1e-5); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / c) % 6, np.where(mx == g, (b - r) / c + 2, (r - g) / c + 4)) * 60
    def band(m, w):   # 1 in the middle of a hue, fading out over w degrees
        d = np.abs((h - m + 180) % 360 - 180); t = np.clip(1 - d / w, 0, 1); return t * t * (3 - 2 * t)
    mor, tur = np.clip(band(290, 85) * 1.5, 0, 1), band(26, 34)
    sat = (.9 - .5 * mor - .2 * tur)[..., None]
    o = l + (a - l) * sat
    o = o + (mor * c)[..., None] * np.float32([.10, .03, -.07])          # morun kalanı toz pembeye döner
    o = o + (1 - np.clip(l * 3.2, 0, 1)) * np.float32([.012, .005, -.004])  # sıcak gölge
    return Image.fromarray((np.clip(a + (o - a) * k, 0, 1) * 255 + .5).astype(np.uint8))
