"""Açılış karelerini siteye koyar: python scripts/marka/acilis.py <kare klasörü> <rife-ncnn-vulkan klasörü>
Kareler: film-gun.py ile çizilen d000, d002… (bilgisayar) ve t000, t002… (telefon). Aradaki tek numaraları RIFE üretir
(https://github.com/nihui/rife-ncnn-vulkan, MIT). Elle çizilmiş tek numaralı kare varsa o kullanılır."""
import glob, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, "../render"))
from renk import renk
sys.path.insert(0, here)
from ton import ton
src, rife = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
def goz(im, k):
    """içeride göz ışığa alışır: lambaların sarısı k oranında dengelenir, oda biraz açılır"""
    if k <= 0: return im
    a = np.asarray(im, np.float32) / 255
    a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4) * (1 + k * (np.array([1.25, 1.36, 1.6], np.float32) - 1))
    a = np.where(a > .72, .72 + .28 * np.tanh((a - .72) / .28), a)   # parlak yerler patlamasın
    return Image.fromarray((np.clip(np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055), 0, 1) * 255 + .5).astype(np.uint8))
out = os.path.join(here, "../../public/opening"); os.makedirs(out, exist_ok=True)
for v, q, k0, k1 in (("d", 70, 42, 58), ("t", 66, 34, 48)):   # son iki sayı: gözün alışmaya başladığı ve alıştığı kare
    files = sorted(glob.glob(f"{src}/{v}[0-9][0-9][02468].jpg"))
    mid = f"{src}/ara-{v}"
    if len(glob.glob(mid + "/*.jpg")) < 2 * len(files):
        shutil.rmtree(mid, ignore_errors=True); os.makedirs(mid)
        with tempfile.TemporaryDirectory() as a:
            for i, f in enumerate(files): shutil.copy(f, f"{a}/{i:04d}.jpg")   # RIFE kısayolları görmez
            subprocess.run([f"{rife}/rife-ncnn-vulkan", "-i", a, "-o", mid, "-m", "rife-v4.6", "-f", "%04d.jpg", "-j", "2:4:2"], cwd=rife, check=True, stderr=subprocess.DEVNULL)
    for old in glob.glob(f"{out}/{v}*.webp"): os.remove(old)
    n = 2 * len(files) - 1
    for i in range(n):
        f = f"{src}/{v}{i:03d}.jpg"
        if not os.path.exists(f): f = f"{mid}/{i + 1:04d}.jpg"   # RIFE counts from 1
        t = min(1, max(0, (i - k0) / (k1 - k0)))
        ton(renk(goz(Image.open(f).convert("RGB"), t * t * (3 - 2 * t)), 0.5)).save(f"{out}/{v}{i:03d}.webp", quality=84 if i == 0 else q, method=5)
    print(v, n, sum(os.path.getsize(x) for x in glob.glob(f"{out}/{v}*.webp")) // 1024, "KB; sayı site.config.ts içindeki home.film ile aynı olmalı")
