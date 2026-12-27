"""Kat kat açılan evin karelerini siteye hazırlar: VENV python katlar.py <maket.py'nin KAT çıktısı> <RIFE klasörü> [ay]
4 derecelik adımlar 2 dereceye iner. public/koleksiyon/kat (gece kat-ay) içine <kat>-<kare>.webp, telefona -small (iki karede bir);
hareketsiz sayfa için kat.webp"""
import os, sys, glob
import numpy as np
from PIL import Image
from vitrin import kareler, yama
d, rife, ay = sys.argv[1], os.path.abspath(sys.argv[2]), sys.argv[3:] == ['ay']
out = os.path.dirname(os.path.abspath(__file__)) + '/../../public/koleksiyon/kat' + ('-ay' if ay else ''); os.makedirs(out, exist_ok=True); top = 0; son = []
for k in range(3):
    L = sorted(glob.glob(f"{d}/koy-{'m' if ay else 'k'}{k}[-+]*.png"), key=lambda f: int(f[-8:-4]))
    for i, im in enumerate(kareler([(lambda a: a if ay else yama(a, 75))(np.array(Image.open(f).convert('RGBA'), np.float32) / 255) for f in L], rife)):
        f = f'{out}/{k}-{i:02d}'
        im.save(f + '.webp', quality=74, alpha_quality=80, method=4); top += os.path.getsize(f + '.webp')
        if i % 2 == 0: im.resize((700, 518), Image.LANCZOS).save(f + '-small.webp', quality=74, alpha_quality=80, method=4)
    son.append(im)
w, h = son[0].size; o = Image.new('RGBA', (w, h + 400))
for im, l in zip(son, (0, .17, .33)): o.alpha_composite(im, (0, 400 - int(l * w)))
b = o.getbbox(); o.crop((0, max(0, b[1] - 20), w, min(h + 400, b[3] + 20))).save(out + '.webp', quality=84, method=6); print(top // 1024, 'KB', o.size, b)
