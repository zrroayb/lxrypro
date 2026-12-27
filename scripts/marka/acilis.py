"""Açılış karelerini siteye koyar: python scripts/marka/acilis.py <kare klasörü> <rife-ncnn-vulkan klasörü>
Kareler: film-gun.py ile çizilen d000, d002… (bilgisayar) ve t000, t002… (telefon). Aradaki tek numaraları RIFE üretir
(https://github.com/nihui/rife-ncnn-vulkan, MIT). Elle çizilmiş tek numaralı kare varsa o kullanılır."""
import glob, os, shutil, subprocess, sys, tempfile
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, "../render"))
from renk import renk
src, rife = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
out = os.path.join(here, "../../public/opening"); os.makedirs(out, exist_ok=True)
for v, q in (("d", 70), ("t", 66)):
    files = sorted(glob.glob(f"{src}/{v}[0-9][0-9][02468].jpg"))
    mid = f"{src}/ara-{v}"
    if len(glob.glob(mid + "/*.jpg")) < 2 * len(files):
        shutil.rmtree(mid, ignore_errors=True); os.makedirs(mid)
        with tempfile.TemporaryDirectory() as a:
            for i, f in enumerate(files): os.symlink(f, f"{a}/{i:04d}.jpg")
            subprocess.run([f"{rife}/rife-ncnn-vulkan", "-i", a, "-o", mid, "-m", "rife-v4.6", "-f", "%04d.jpg", "-j", "2:4:2"], cwd=rife, check=True, stderr=subprocess.DEVNULL)
    for old in glob.glob(f"{out}/{v}*.webp"): os.remove(old)
    n = 2 * len(files) - 1
    for i in range(n):
        f = f"{src}/{v}{i:03d}.jpg"
        if not os.path.exists(f): f = f"{mid}/{i + 1:04d}.jpg"   # RIFE counts from 1
        renk(Image.open(f).convert("RGB"), 0.5).save(f"{out}/{v}{i:03d}.webp", quality=84 if i == 0 else q, method=5)
    print(v, n, sum(os.path.getsize(x) for x in glob.glob(f"{out}/{v}*.webp")) // 1024, "KB; sayı site.config.ts içindeki home.film ile aynı olmalı")
