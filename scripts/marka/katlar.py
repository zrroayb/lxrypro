"""Kat kat açılan evin karelerini siteye hazırlar: VENV python katlar.py <maket.py'nin KAT çıktısı> <RIFE klasörü> [ev]
4 derecelik adımlar 2 dereceye iner. public/koleksiyon/kat/<kat>-<kare>.webp (telefona -small, iki karede bir) ve hareketsiz sayfa için kat.webp"""
import os, sys, glob, importlib.util
import numpy as np
from PIL import Image
d, rife, ev = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'koy'
here = os.path.dirname(os.path.abspath(__file__))
src = open(here + '/vitrin.py').read(); exec(src[src.index('import os'):src.index('isik, gece')]); rife = os.path.abspath(rife); exec(src[src.index('def ara('):src.index('for ev in evler')])
out = here + '/../../public/koleksiyon/kat'; os.makedirs(out, exist_ok=True); top = 0; son = []
for k in range(3):
    F = [np.asarray(Image.open(f).convert('RGBA'), np.float32) / 255 for f in sorted(glob.glob(f'{d}/{ev}-k{k}-*.png'), key=lambda f: int(f[-8:-4]))]
    R, A = [x[..., :3] * x[..., 3:] for x in F], [np.repeat(x[..., 3:], 3, -1) for x in F]; r2, a2 = ara(R, ev), ara(A, ev)
    for i in range(2 * len(F) - 1):
        im = resim(R[i // 2], A[i // 2][..., :1]) if i % 2 == 0 else resim(r2[i // 2], a2[i // 2][..., :1]); f = f'{out}/{k}-{i:02d}'
        im.save(f + '.webp', quality=74, alpha_quality=80, method=4); top += os.path.getsize(f + '.webp')
        if i % 2 == 0: im.resize((700, 518), Image.LANCZOS).save(f + '-small.webp', quality=74, alpha_quality=80, method=4)
    son.append(im)
w, h = son[0].size; o = Image.new('RGBA', (w, 1040))
for im, l in zip(son, (0, .17, .33)): o.alpha_composite(im, (0, max(0, 1040 - h - int(l * w)))) if 1040 - h - int(l * w) >= 0 else o.alpha_composite(im.crop((0, int(l * w) - 1040 + h, w, h)), (0, 0))
o.save(out + '.webp', quality=84, method=6); print(top // 1024, 'KB')
