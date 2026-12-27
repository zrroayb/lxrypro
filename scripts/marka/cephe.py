"""Cephe seçimi: python cephe.py <maket.py'nin CEPHE çıktısı> <doku klasörü>
public/koleksiyon/cephe içine <duvar>-<ahşap>[-ay].webp (telefona -small) ve seçim düğmelerinin dokuları ornek-<ad>.webp"""
import glob, os, sys
import numpy as np
from PIL import Image
from vitrin import yama
d, dok = sys.argv[1:3]; out = os.path.dirname(os.path.abspath(__file__)) + '/../../public/koleksiyon/cephe'; os.makedirs(out, exist_ok=True)
L = sorted(glob.glob(f'{d}/koy-*.png')); B = np.array([Image.open(f).convert('RGBA').getchannel('A').point(lambda v: 255 * (v > 8)).getbbox() for f in L])
k = (int(B[:, 0].min()) - 24, int(B[:, 1].min()) - 24, int(B[:, 2].max()) + 24, int(B[:, 3].max()) + 24); print('ölçü', k[2] - k[0], k[3] - k[1])   # hepsi aynı çerçeveyle kesilir
for f in L:
    a = os.path.basename(f)[4:-4]; ad = a[:-2] + ('-ay' if a.endswith('-m') else ''); im = Image.open(f).convert('RGBA').crop(k)
    if a.endswith('-a'): im = Image.fromarray((yama(np.array(im, np.float32) / 255, 80) * 255).astype(np.uint8))
    im.save(f'{out}/{ad}.webp', quality=80, alpha_quality=85, method=6); im.resize((900, round(900 * im.height / im.width)), Image.LANCZOS).save(f'{out}/{ad}-small.webp', quality=78, alpha_quality=85, method=6)
def ornek(ad, doku, renk=None, k=0., genis=.22):
    if doku: im = Image.open(f'{dok}/{doku}_diff.jpg').convert('RGB'); s = int(im.width * genis); im = im.crop((s, s, 2 * s, 2 * s)).resize((160, 160), Image.LANCZOS); a = np.asarray(im, np.float32) / 255
    else: a = np.ones((160, 160, 3), np.float32) * np.float32(renk); k = 0
    if renk and doku: l = a.mean(-1, keepdims=True); a = np.clip(np.float32(renk) * (1 + (l / l.mean() - 1) * k), 0, 1)
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{out}/ornek-{ad}.webp', quality=84)
ornek('beyaz', 'siva', (.90, .87, .82), .8); ornek('toprak', 'siva', (.72, .53, .38), 1.); ornek('tas', 'tas', None, genis=.16)
ornek('ceviz', 'ceviz'); ornek('mese', 'mese'); ornek('mavi', None, (.13, .30, .46))
