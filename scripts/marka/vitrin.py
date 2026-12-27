"""Maket karelerini siteye hazırlar: VENV python vitrin.py <aydınlık klasörü> <gece klasörü> <RIFE klasörü> [ev,ev…]
4 derecelik adımlar 2 dereceye iner (aradakini RIFE çizer). public/koleksiyon/<ev>/00.webp…, <ev>-gece.webp, <ev>.webp"""
import os, sys, glob, shutil, subprocess, tempfile
import numpy as np
from PIL import Image
isik, gece, rife = map(os.path.abspath, sys.argv[1:4])
evler = sys.argv[4].split(',') if len(sys.argv) > 4 else ['koy', 'avlu', 'revak', 'tas', 'bag', 'teras', 'yamac']
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/koleksiyon'); os.makedirs(out, exist_ok=True)
ACI = range(-64, 21, 4)
def oku(d, ev, h): return [np.asarray(Image.open(f'{d}/{ev}-{h}{a:+04d}.png').convert('RGBA'), np.float32) / 255 for a in ACI]
def ara(L, ad):
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(t + '/a'); os.makedirs(t + '/b')
        for i, x in enumerate(L): Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{t}/a/{i:04d}.png')
        subprocess.run([f'{rife}/rife-ncnn-vulkan', '-i', t + '/a', '-o', t + '/b', '-m', 'rife-v4.6', '-f', '%04d.png', '-j', '1:2:1'], cwd=rife, check=True, stderr=subprocess.DEVNULL)
        return [np.asarray(Image.open(f'{t}/b/{2 * i + 2:04d}.png').convert('RGB'), np.float32) / 255 for i in range(len(L) - 1)]
def resim(renk, a):   # renk alfa ile çarpılmış
    a = np.clip(a, 0, 1); r = np.where(a > .004, renk / np.maximum(a, .004), 0); return Image.fromarray((np.clip(np.concatenate([r, a], -1), 0, 1) * 255 + .5).astype(np.uint8))
for ev in evler:
    F = oku(isik, ev, 'a'); R, A = [x[..., :3] * x[..., 3:] for x in F], [np.repeat(x[..., 3:], 3, -1) for x in F]
    r2, a2 = ara(R, ev), ara(A, ev); os.makedirs(f'{out}/{ev}', exist_ok=True); top = 0
    for i in range(2 * len(F) - 1):
        im = resim(R[i // 2], A[i // 2][..., :1]) if i % 2 == 0 else resim(r2[i // 2], a2[i // 2][..., :1])
        im.save(f'{out}/{ev}/{i:02d}.webp', quality=74, alpha_quality=80, method=4); top += os.path.getsize(f'{out}/{ev}/{i:02d}.webp')
        if i == 21: im.save(f'{out}/{ev}.webp', quality=84, method=6)
    G = oku(gece, ev, 'g'); h, w = G[0].shape[:2]; s = Image.new('RGBA', (w * 5, h * 5))
    for i, x in enumerate(G): s.paste(Image.fromarray((x * 255 + .5).astype(np.uint8)), (i % 5 * w, i // 5 * h))
    s.save(f'{out}/{ev}-gece.webp', quality=72, method=4); s.resize((w * 3, h * 3), Image.LANCZOS).save(f'{out}/{ev}-gece-small.webp', quality=70, method=4)
    print(ev, top // 1024, 'KB', os.path.getsize(f'{out}/{ev}-gece.webp') // 1024, 'KB gece', flush=True)
