"""Açılış karelerini siteye koyar: python scripts/marka/acilis.py <kare klasörü> <rife-ncnn-vulkan klasörü>
Kareler: film-gun.py ile çizilen d000, d002… (bilgisayar) ve t000, t002… (telefon). Eksik tek numaraları ve sonra her iki kare arasına bir kare daha RIFE üretir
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
def ara(files, d):
    """aradaki kareleri RIFE üretir; bir kez üretilen saklanır. dönen liste: 2n - 1 kare"""
    if len(glob.glob(d + "/*.jpg")) < 2 * len(files):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        with tempfile.TemporaryDirectory() as a:
            for i, f in enumerate(files): shutil.copy(f, f"{a}/{i:04d}.jpg")   # RIFE kısayolları görmez
            subprocess.run([f"{rife}/rife-ncnn-vulkan", "-i", a, "-o", d, "-m", "rife-v4.6", "-f", "%04d.jpg", "-j", "2:4:2"], cwd=rife, check=True, stderr=subprocess.DEVNULL)
    return [files[i // 2] if i % 2 == 0 else f"{d}/{i + 1:04d}.jpg" for i in range(2 * len(files) - 1)]   # RIFE birden sayar
for v, q, k0, k1 in (("d", 64, 84, 116), ("t", 60, 68, 96)):   # son iki sayı: gözün alışmaya başladığı ve alıştığı kare
    cift = sorted(glob.glob(f"{src}/{v}[0-9][0-9][02468].jpg"))
    ilk = [f"{src}/{v}{i:03d}.jpg" if os.path.exists(f"{src}/{v}{i:03d}.jpg") else f for i, f in enumerate(ara(cift, f"{src}/ara-{v}"))]
    hepsi = ara(ilk, f"{src}/ara2-{v}")
    for old in glob.glob(f"{out}/{v}*.webp"): os.remove(old)
    for i, f in enumerate(hepsi):
        t = min(1, max(0, (i - k0) / (k1 - k0)))
        ton(renk(goz(Image.open(f).convert("RGB"), t * t * (3 - 2 * t)), 0.5)).save(f"{out}/{v}{i:03d}.webp", quality=84 if i == 0 else q, method=5)
    print(v, len(hepsi), sum(os.path.getsize(x) for x in glob.glob(f"{out}/{v}*.webp")) // 1024, "KB; sayı site.config.ts içindeki home.film ile aynı olmalı")
