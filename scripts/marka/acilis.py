"""Açılış karelerini siteye koyar: python scripts/marka/acilis.py <kare klasörü>
Kareler: film-gun.py ile çizilen d000.jpg… (bilgisayar) ve t000.jpg… (telefon)."""
import glob, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(here, "../render"))
from renk import renk
out = os.path.join(here, "../../public/opening"); os.makedirs(out, exist_ok=True)
for v, q in (("d", 72), ("t", 68)):
    files = sorted(glob.glob(f"{sys.argv[1]}/{v}[0-9][0-9][0-9].jpg"))
    if not files: continue
    for old in glob.glob(f"{out}/{v}*.webp"): os.remove(old)
    for f in files: i = int(f[-7:-4]); renk(Image.open(f).convert("RGB"), 0.5).save(f"{out}/{v}{i:03d}.webp", quality=84 if i == 0 else q, method=5)
    print(v, len(files), sum(os.path.getsize(x) for x in glob.glob(f"{out}/{v}*.webp")) // 1024, "KB; site.config.ts içinde home.film.frames sayısını buna göre yazın")
