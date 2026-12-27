"""Maket karelerini siteye hazırlar: VENV python vitrin.py <aydınlık klasörü> <gece klasörü> <ay klasörü> <RIFE klasörü> [ev,ev…]
4 derecelik adımlar 2 dereceye iner (aradakini RIFE çizer). public/koleksiyon içine:
<ev>/00.webp… gündüz, <ev>-ay/00.webp… ay ışığı, <ev>.webp ve <ev>-ay.webp önden, <ev>-gun.webp ve <ev>-gece.webp yanda bekleyenler.
Hazır olanı yeniden yapmaz; yenilemek için dosyasını silin."""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as N
ACI = range(-64, 21, 4)
def yama(a, en=30):   # köşede üst üste binen iki yüzey siyah nokta bırakır; çevresinin rengiyle kapanır
    l = a[..., :3].max(-1); L, _ = N.label((l < .13) & (a[..., 3] > .9))
    for i, (y, x) in enumerate(N.find_objects(L)):
        s = (slice(max(0, y.start - 4), y.stop + 4), slice(max(0, x.start - 4), x.stop + 4)); b = L[s] == i + 1
        if b.sum() > en: continue
        d = N.binary_dilation(b, iterations=2); r = N.binary_dilation(d, iterations=2) & ~d & (a[s][..., 3] > .9)
        if r.sum() < 8 or np.median(l[s][r]) < .42 or l[s][r].min() < .2: continue
        t = a[s]; k = d & (t[..., 3] > .5); t[k] = [*np.median(t[r][:, :3], 0), 1]
    return a
def oku(d, ev, h):
    F = [np.asarray(Image.open(f'{d}/{ev}-{h}{a:+04d}.png').convert('RGBA'), np.float32) / 255 for a in ACI]
    return [yama(x.copy()) for x in F] if h == 'a' else F
def ara(L, rife):
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(t + '/a'); os.makedirs(t + '/b')
        for i, x in enumerate(L): Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{t}/a/{i:04d}.png')
        subprocess.run([f'{rife}/rife-ncnn-vulkan', '-i', t + '/a', '-o', t + '/b', '-m', 'rife-v4.6', '-f', '%04d.png', '-j', '1:2:1'], cwd=rife, check=True, stderr=subprocess.DEVNULL)
        return [np.asarray(Image.open(f'{t}/b/{2 * i + 2:04d}.png').convert('RGB'), np.float32) / 255 for i in range(len(L) - 1)]
def resim(renk, a):   # renk alfa ile çarpılmış
    a = np.clip(a, 0, 1); r = np.where(a > .004, renk / np.maximum(a, .004), 0); return Image.fromarray((np.clip(np.concatenate([r, a], -1), 0, 1) * 255 + .5).astype(np.uint8))
def kareler(F, rife):   # n kareden 2n-1 kare
    R, A = [x[..., :3] * x[..., 3:] for x in F], [np.repeat(x[..., 3:], 3, -1) for x in F]
    r2, a2 = ara(R, rife), ara(A, rife)
    return [resim(R[i // 2], A[i // 2][..., :1]) if i % 2 == 0 else resim(r2[i // 2], a2[i // 2][..., :1]) for i in range(2 * len(F) - 1)]
def tabaka(G, f, w=500, h=350):
    s = Image.new('RGBA', (w * 5, h * 5))
    for i, x in enumerate(G): s.paste(Image.fromarray((x * 255 + .5).astype(np.uint8)).resize((w, h), Image.LANCZOS), (i % 5 * w, i // 5 * h))
    s.save(f'{f}.webp', quality=72, method=4); s.resize((w * 3, h * 3), Image.LANCZOS).save(f'{f}-small.webp', quality=70, method=4)

if __name__ == '__main__':
    isik, gece, ay, rife = map(os.path.abspath, sys.argv[1:5])
    evler = sys.argv[5].split(',') if len(sys.argv) > 5 else ['koy', 'avlu', 'revak', 'tas', 'bag', 'teras', 'yamac']
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/koleksiyon'); os.makedirs(out, exist_ok=True)
    for ev in evler:
        for d, h, ek in ((isik, 'a', ''), (ay, 'm', '-ay')):
            o = f'{out}/{ev}{ek}'
            try: F = oku(d, ev, h)
            except FileNotFoundError: print(ev, ek or 'gündüz', 'henüz yok', flush=True); continue
            if not ek and not os.path.exists(o + '-gun.webp'): tabaka(F, o + '-gun')
            if os.path.exists(f'{o}/42.webp'): continue
            os.makedirs(o, exist_ok=True); top = 0
            for i, im in enumerate(kareler(F, rife)):
                if i == 21: im.save(o + '.webp', quality=84, method=6)
                im.save(f'{o}/{i:02d}.webp', quality=74, alpha_quality=80, method=4); top += os.path.getsize(f'{o}/{i:02d}.webp')
            print(ev, ek or 'gündüz', top // 1024, 'KB', flush=True)
        if not os.path.exists(f'{out}/{ev}-gece.webp'): tabaka(oku(gece, ev, 'g'), f'{out}/{ev}-gece')
