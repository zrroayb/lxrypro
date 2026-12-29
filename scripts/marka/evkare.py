"""ev.py için çekim listesi (SAHNE): dört evin proje görselleri ve kapaktan yürüyüşleri.
python evkare.py gorsel <ev> <kiud> <ga> [hizli]            k kapak, i ikinci görsel, u üçüncü, d dördüncü; g gündüz, a gece
python evkare.py yuru <ev> <kare> <g|a> [ilk son adım]      ilk kare kapağın, son kare ikinci görselin durduğu yer"""
import json, sys
import numpy as np
# göz, bakış, açı, saat, göz alışması gündüz ve gece (evin kendi ölçüsü: x sağ, z ön, y yukarı)
K = dict(
 bag=dict(k=([13, 17, 2.4], [-.8, -1, 1.5], 48, .8, -.08, .3), i=([1.2, 3.7, 1.6], [-7, 2.0, 1.3], 62, .8, .15, .2), u=([1.3, .3, 1.6], [-6.5, -2.2, 1.1], 66, .7, .5, .1), d=([9.3, 7.2, 1.3], [0, 1.6, 1.5], 60, .82, 0, .2)),
 avlu=dict(k=([5.5, 23, 9.8], [-.3, 0, 2.2], 49, .7, 0, .3), i=([-.6, 6.15, 1.65], [.2, -3, 1.5], 68, .7, .1, .1), u=([-.9, -2.0, 1.6], [.8, 6, 1.3], 68, .5, .1, .15), d=([-3.5, -6.1, 1.6], [2.6, 1, 1.2], 66, .66, .5, .1)),
 revak=dict(k=([12, 17, 2.3], [-1.2, -1, 2.3], 48, .8, -.08, .3), i=([2.8, .9, 1.6], [-4, 3.2, 1.5], 64, .8, 0, .1), u=([2.9, -4.2, 1.6], [-3, 1.5, 1.4], 66, .72, .4, .1), d=([-9.2, 7.7, 1.5], [1, -.5, 2.0], 58, .82, 0, .2)),
 teras=dict(k=([12.5, 17.5, 5.4], [-1.6, 0, 2.3], 50, .82, -.1, .3), i=([1.1, -.4, 4.5], [-6, 6.4, 3.3], 64, .82, 0, .1), u=([6.6, -6.7, 4.2], [1.6, 0, 3.8], 64, .74, .4, .1), d=([7.4, -1.35, 4.3], [0, 3.4, 3.4], 64, .8, .1, .1)))
EK = dict(avlu=dict(az0=25, ayaz=-45))
# ara duraklar: s, x z y, bakış yönü (derece: 0 = +x, sola dönüş artar), bakış yüksekliği farkı, açı
YOL = dict(bag=[(.3, 8, 12.2, 2.1, 122, -1.5, 51), (.55, 3.4, 8.6, 1.8, 120, -1, 56), (.78, 1.3, 5.6, 1.65, 138, -1.5, 60)],
 avlu=[(.3, 2.8, 16.5, 5.2, 100, -14, 52), (.55, .9, 11.6, 2.3, 94, -5, 57), (.75, .62, 8.3, 1.7, 91, -1.5, 62), (.88, .4, 7.0, 1.65, 88, -1, 66)],
 revak=[(.3, 7.2, 11.6, 2.0, 125, .5, 52), (.55, 3.85, 7.4, 1.75, 118, 0, 57), (.76, 2.55, 3.9, 1.62, 135, 0, 61), (.88, 2.45, 2.2, 1.6, 166, -.5, 63)],
 teras=[(.22, 8.2, 12.2, 3.9, 124, -6, 53), (.4, 4.6, 7.4, 2.35, 112, 1, 58), (.52, 4.0, 4.6, 1.8, 98, 8, 62), (.66, 3.95, 1.6, 3.95, 112, 1, 63), (.79, 3.0, .45, 4.25, 162, -4, 64)])
def pch(xs, ys, x):
    xs = np.array(xs, float); ys = np.array(ys, float); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs))
    for i in range(1, len(xs) - 1):
        if d[i - 1] * d[i] > 0: w1 = 2 * h[i] + h[i - 1]; w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    i = int(np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1)); t = np.clip((x - xs[i]) / h[i], 0, 1)
    return float(ys[i] * (2 * t**3 - 3 * t * t + 1) + h[i] * m[i] * (t**3 - 2 * t * t + t) + ys[i + 1] * (3 * t * t - 2 * t**3) + h[i] * m[i + 1] * (t**3 - t * t))
def uc(s, q): e, l, f = q[:3]; dx, dz, dy = (l[j] - e[j] for j in (0, 1, 2)); y = float(np.degrees(np.arctan2(-dz, dx))); return (s, *e, y + 360 * (y < 0), float(np.degrees(np.arctan2(dy, np.hypot(dx, dz)))), f)
is_, ev = sys.argv[1:3]; S = []
if is_ == 'gorsel':
    for q in sys.argv[3]:
        e, l, f, h, a, b = K[ev][q]
        for g in sys.argv[4]: S.append(dict(name=f'{ev}-{q}-{g}', eye=e, look=l, fov=f, **(dict(h=h, evek=a) if g == 'g' else dict(h=1, evek=b, ay=.95))))
else:
    N, g = int(sys.argv[3]), sys.argv[4]; a, b, st = [int(v) for v in sys.argv[5:8]] or (0, N, 1); A, B = K[ev]['k'], K[ev]['i']; P = [uc(0, A), *YOL[ev], uc(1, B)]
    for i in sorted(range(a, b, st), key=lambda i: (min((q for q in range(4) if i % (16 >> q) == 0), default=4), i)):      # önce seyrek kareler
        s = i / (N - 1); x, z, y, yn, eg, fov = [pch([p[0] for p in P], [p[j] for p in P], s) for j in range(1, 7)]; r = np.radians(yn); w = s * s * (3 - 2 * s); j = 4 if g == 'g' else 5
        S.append(dict(name=f'{"gun" if g == "g" else "ay"}{i:03d}', eye=[round(q, 4) for q in (x, z, y)], look=[round(float(q), 4) for q in (x + 8 * np.cos(r), z - 8 * np.sin(r), y + 8 * np.tan(np.radians(eg)))], fov=round(fov, 3), evek=round(A[j] + (B[j] - A[j]) * w, 3), **(dict(h=round(A[3] + (B[3] - A[3]) * s, 4)) if g == 'g' else dict(h=1, ay=.95))))
print(json.dumps(dict(ev=ev, shots=S, **({'hizli': 1} if sys.argv[-1] == 'hizli' else {}), **EK.get(ev, {}))))
