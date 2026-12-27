"""Ana sayfanın 3B koyu: yedi ev, arazi, iskele, ağaçlar. Geometriyi çıkarır, ışığı Cycles ile pişirir.
VENV python dunya.py <çıktı klasörü> <örnek> [bölüm,bölüm…]   bölümler: evler + arazi; boşsa hepsi"""
import sys, os, math, json, time
import numpy as np
D = '/tmp/claude-0/s/061202524305/scratchpad/'
outd, SPP = sys.argv[1], int(sys.argv[2]); only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(outd, exist_ok=True)
s = open(D + 'evler.py').read(); s = s[s.index('def su():'):s.index('def area(')]
a = s.index('def su():'); b = s.index('Q = {}'); s = s[b:]                      # yalnız yapı çizen işlevler
sys.argv = ['x', 'x', '10', '10', '1', 'dusk']
src = open(D + 'scene.py').read(); src = src[:src.index("M={\n")] + "M={}\n" + src[src.index("def mesh(name"):src.index("FLO=[];FLU=[]")]; exec(src)
AG, CL, BG_, PADS = [], [], [], []
class Any(dict):
    def __missing__(self, k): return None
M = Any(); lf = None
import re
s = re.sub(r"^M\['\w+'\] = .*$", '', s, flags=re.M); T1, T2 = 'zeytin', 'zeytin2'
exec(s)
def agac(t, x, z, h, rz, y=0): AG.append((x, y, z, h, rz))
def cali(x0, x1, z0, z1, y=0, n=None, h=(.4, .8)):
    k('toprak', x0, x1, y, y + .1, z0, z1)
    for _ in range(n or int((x1 - x0) * (z1 - z0) * 3) + 5): CL.append((R.uniform(x0 + .15, x1 - .15), y + .05, R.uniform(z0 + .15, z1 - .15), R.uniform(*h)))
def begonvil(P, n=2600, renk=((.50, .03, .12), (.62, .06, .18), (.36, .02, .08), (.10, .14, .04))):
    for _ in range(int(n * .55)):
        x, y, z, r = R.choice(P); BG_.append((x + R.gauss(0, r), y + R.gauss(0, r * .55), z + R.gauss(0, r * .7), R.uniform(.08, .15), R.choice(renk)))
def taban(x0, x1, z0, z1, y=0, d=1.0):
    k('tiles', x0, x1, y - .12, y, z0, z1); k('masonry', x0 + .12, x1 - .12, y - max(d, 1) - 2.6, y - .12, z0 + .12, z1 - .12); PADS.append((x0, x1, z0, z1, y))
KEM = []
def mesh2(name, V, F, mt, U=None, *a, **q): KEM.append((V, F)); return None
_m = mesh; 
def kemer_(*a, **q):
    global mesh; o = mesh; mesh = mesh2; r = kemer(*a, **q); mesh = o; return r
src_r = s[s.index('def revak():'):s.index("EV = dict(")].replace('kemer(', 'kemer_('); exec(src_r)

# ev: açı, yarıçap, yükseklik, kat kesimleri
YER = dict(yamac=(-97, 88, 4.2, ()), tas=(-58, 79, 4.6, (2.9, 5.93)), bag=(-29, 84, 7.4, (2.74,)), koy=(0, 80, 4.4, (2.9, 5.93)), avlu=(27, 85, 7.8, (2.74, 5.74)), revak=(53, 80, 4.8, (3.02, 5.9)), teras=(79, 82, 4.6, (2.6, 5.34)), arsa=(104, 80, 5.2, ()))
def arsa():
    k('masonry', -10.3, 10.3, -2, .35, -8.4, -8); k('masonry', -10.3, -9.9, -2, .35, -8, 8); k('masonry', 9.9, 10.3, -2, .35, -8, 8)
    for x in (-7, 7):
        for z in (-4.5, 4.5): k('wood', x - .05, x + .05, -.5, 1.1, z - .05, z + .05)
    PADS.append((-10.3, 10.3, -8.4, 9, .05)); agac(T1, -7.8, 6, 4.8, 1); return 20
EV['arsa'] = arsa; EV['revak'] = revak
LAY = dict(panel=0, masonry=1, tiles=2, wood=3, parke=4, stone=5, toprak=6, metal=7)
RENK = dict(panel=(.80, .76, .69), masonry=(.50, .42, .32), tiles=(.52, .45, .36), wood=(.30, .18, .10), parke=(.34, .21, .12), stone=(.55, .48, .39), toprak=(.16, .11, .07), metal=(.05, .045, .04), ic=(.74, .66, .55), perde=(.80, .75, .66), room2=(.62, .56, .47), halidoku=(.52, .45, .36), abajur=(1, .8, .5), pirinc=(.5, .34, .16), derz=(.2, .17, .14), mavi=(.3, .5, .5))
FACE = [((0, 2, 3, 1), 2, 0), ((4, 5, 7, 6), 2, 1), ((0, 1, 5, 4), 1, 0), ((2, 6, 7, 3), 1, 1), ((0, 4, 6, 2), 0, 0), ((1, 3, 7, 5), 0, 1)]
def topla(ad):
    """kutuları kat kat yüzlere çevirir; kendi katında gömülü kalan yüzler atılır. yüz: (köşeler4, normal, katman, renk, kat)"""
    Q.clear(); LAMBA.clear(); [q.clear() for q in (AG, CL, BG_, PADS, KEM)]; R.seed(7); EV[ad](); cuts = YER[ad][3]
    B = []; su, cam = [], []
    for m, L in Q.items():
        for i, b in enumerate(L):
            x, y, z, w, h, d = b[:6]
            if m in ('panel', 'masonry'): h -= (i % 11) * .003
            if m == 'su': su.append((x, y + h, z, w, d)); continue
            pieces = [(y, h)]
            for c in cuts:
                pieces = [p for (u, v) in pieces for p in (((u, c - u), (c, u + v - c)) if u + .04 < c < u + v - .04 else ((u, v),))]
            for u, v in pieces:
                kat = sum(u + .02 >= c for c in cuts)
                if m == 'glass': cam.append((x, u, z, w, v, d, kat)); continue
                c = tuple(b[6:9]) if m in ('odaic', 'room') else (1, 1, 1) if m in LAY else RENK[m]
                B.append((x, u, z, w, v, d, m, c, kat))
    G = np.array([q[:6] for q in B]); lo, hi = G[:, :3], G[:, :3] + G[:, 3:]; kt = np.array([q[8] for q in B])
    yuz = []; g = np.linspace(.03, .97, 7)
    for i, q in enumerate(B):
        x, y, z, w, h, d, m, c, kat = q; lg = int(np.argmax((w, h, d)))
        ot = (kt == kat); ot[i] = False
        near = ot & np.all(lo < hi[i] + .02, 1) & np.all(hi > lo[i] - .02, 1); nl, nh = lo[near], hi[near]
        for ax in range(3):
            for sd in (0, 1):
                e = [w, h, d]; r = [t for t in range(3) if t != ax]; P = np.zeros((49, 3)); gg = np.array([(u, v) for u in g for v in g])
                P[:, r[0]] = lo[i][r[0]] + gg[:, 0] * e[r[0]]; P[:, r[1]] = lo[i][r[1]] + gg[:, 1] * e[r[1]]; P[:, ax] = (hi if sd else lo)[i][ax] + (.004 if sd else -.004)
                if len(nl) and np.all(np.any(np.all(P[:, None] > nl[None] - 1e-4, 2) & np.all(P[:, None] < nh[None] + 1e-4, 2), 1)): continue
                if ax == 1 and not sd and y < .3 and m != 'panel': continue
                o = [0, 0, 0]; o[ax] = 1 if sd else -1; a0, a1 = r
                c4 = []
                for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)): p = [0, 0, 0]; p[ax] = (hi if sd else lo)[i][ax]; p[a0] = lo[i][a0] + u * e[a0]; p[a1] = lo[i][a1] + v * e[a1]; c4.append(p)
                if (np.dot(np.cross(np.subtract(c4[1], c4[0]), np.subtract(c4[3], c4[0])), o)) < 0: c4.reverse()
                kes = ax == 1 and sd and m in ('panel', 'masonry', 'odaic', 'room', 'ic') and any(abs(hi[i][1] - q_) < .004 for q_ in cuts); yuz.append((c4, o, 12 if kes else LAY.get(m, 8) + 16 * lg, c, kat, e[a0], e[a1], m))
    return yuz, su, cam

# ---- arazi
def gur(x, y, f, sd):       # yumuşak gürültü
    x = np.asarray(x) * f + sd * 17.3; y = np.asarray(y) * f + sd * 9.1; i, j = np.floor(x), np.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    H = lambda a, b: np.modf(np.abs(np.sin(a * 127.1 + b * 311.7 + sd) * 43758.5453))[0]
    return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v
def st(a, b, x): t_ = np.clip((np.asarray(x) - a) / (b - a), 0, 1); return t_ * t_ * (3 - 2 * t_)
PAD = []
def yuk(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z); th = np.degrees(np.arctan2(x, -z))
    kara = st(143, 118, np.abs(th) + (gur(x, z, .03, 3) - .5) * 14); kiyi = 59 + 5 * (gur(x, z, .045, 1) - .5) + (1 - kara) * 120
    d = r - kiyi; h = -3.5 + 4.6 * st(-7, 4, d) + 3.2 * st(4, 16, d) + (18 + 24 * gur(th, 0, .045, 5)) * st(24, 150, d) * kara + 9 * (gur(x, z, .022, 7) - .45) * st(28, 80, d) + 1.1 * (gur(x, z, .12, 9) - .5) * st(0, 10, d) + .5 * (gur(x, z, .5, 11) - .5) * st(-3, 5, d)
    b = np.zeros_like(h)
    for t_, X, Y, Z, (x0, x1, z0, z1, py) in PAD:
        c, s_ = math.cos(t_), math.sin(t_); dx, dz = x - X, z - Z; lx, lz = dx * c + dz * s_, -dx * s_ + dz * c
        q = np.hypot(np.maximum(0, np.maximum(x0 - lx, lx - x1)), np.maximum(0, np.maximum(z0 - lz, lz - z1))); w = st(13, 1.5, q); h = h * (1 - w) + (Y + py - .55) * w
    return h
YUZ = {}
for ad in YER:
    YUZ[ad] = topla(ad); t_, r_, y_, _ = YER[ad]; t_ = math.radians(t_); X, Z = r_ * math.sin(t_), -r_ * math.cos(t_)
    YUZ[ad] = (*YUZ[ad], list(LAMBA), list(AG), list(CL), list(BG_), list(KEM), (t_, X, y_, Z)); PAD += [(t_, X, y_, Z, p) for p in sorted(PADS, key=lambda p: -p[4])]
    print(ad, 'yüz', len(YUZ[ad][0]), 'cam', len(YUZ[ad][2]), 'lamba', len(LAMBA))
def dunyaya(ad, p):         # evin yerelinden dünyaya; yerel +z koyun ortasına bakar
    t_, X, Y, Z = YUZ[ad][8]; c, s_ = math.cos(t_), math.sin(t_); return (X + p[0] * c - p[2] * s_, Y + p[1], Z + p[0] * s_ + p[2] * c)

# ---- ışık haritası yerleşimi
def yerlestir(kutu, N, pad=2):
    """raf raf dizer; (en, boy) piksel listesi -> (x, y) ya da None"""
    o = sorted(range(len(kutu)), key=lambda i: -kutu[i][1]); x = y = pad; raf = 0; r = [None] * len(kutu)
    for i in o:
        w, h = kutu[i]
        if x + w + pad > N: x = pad; y += raf + pad; raf = 0
        if y + h + pad > N: return None
        r[i] = (x, y); x += w + pad; raf = max(raf, h)
    return r
N = 2048
def uvler(yuz):
    ds = 44.
    while True:
        k_ = []; dn = []
        for f in yuz:
            a_, b_ = np.linalg.norm(np.subtract(f[0][1], f[0][0])), np.linalg.norm(np.subtract(f[0][2], f[0][1])); q = ds * (1 if f[7] in ('panel', 'masonry', 'tiles', 'parke', 'toprak') else .6); w, h = max(2, round(a_ * q)), max(2, round(b_ * q)); dn.append(h > w); k_.append((max(w, h), min(w, h)))
        r = yerlestir(k_, N)
        if r: break
        ds *= .96
    U = []
    for (x, y), (w, h), d_ in zip(r, k_, dn):
        c = [(x + .5, y + .5), (x + w - .5, y + .5), (x + w - .5, y + h - .5), (x + .5, y + h - .5)]
        if d_: c = [c[0], c[3], c[2], c[1]]
        U.append([(u / N, v / N) for u, v in c])
    return U, ds
DT = np.dtype([('p', '<i2', 3), ('n', 'i1', 2), ('t', '<u2', 2), ('c', 'u1', 4)])
def paket(P, Nn, T, C, olc):
    v = np.zeros(len(P), DT); v['p'] = np.clip(np.round(np.array(P) / olc), -32767, 32767); n = np.array(Nn, float); n /= np.linalg.norm(n, axis=1, keepdims=True); o = n[:, :2] / np.abs(n).sum(1, keepdims=True); neg = n[:, 2] < 0
    sg = np.where(o >= 0, 1, -1); o2 = (1 - np.abs(o[:, ::-1])) * sg; o = np.where(neg[:, None], o2, o); v['n'] = np.round(o * 127); v['t'] = np.round(np.clip(T, 0, 1) * 65535); v['c'] = C; return v.tobytes()
def renk8(c): return [int(round(min(1, q) ** (1 / 2.2) * 255)) for q in c]
META = {'evler': {}, 'olc': .001}
def matb(name, renk=None, em=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    if renk: b.inputs['Base Color'].default_value = (*renk, 1)
    else: q = n.nodes.new('ShaderNodeAttribute'); q.attribute_name = 'Col'; n.links.new(q.outputs[0], b.inputs['Base Color'])
    if em: b.inputs['Emission Color'].default_value = (*em[0], 1); b.inputs['Emission Strength'].default_value = em[1]
    return m
HED = {}
def hedef(ad, V, F, U, C):
    m = matb('b' + ad); t = m.node_tree.nodes.new('ShaderNodeTexImage'); im = bpy.data.images.new('L' + ad, N, N, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'; t.image = im; m.node_tree.nodes.active = t
    o = mesh('ev' + ad, [(p[0], -p[2], p[1]) for p in V], F, m, U, C); HED[ad] = (o, im); return o
sum_ = matb('sum', (.02, .1, .1), ((.10, .42, .42), .9)); govde = matb('ag', (.06, .075, .035)); lam = matb('ab', (.9, .8, .6), ((1, .66, .34), 7))
for ad, (yuz, su, cam, lamba, ag, cl, bg, kem, yer) in YUZ.items():
    for V, F in kem:       # kemer: yan yüzler ince şeritler, ön/arka çokgen
        A_ = [(v[0], v[2], -v[1]) for v in V]
        for f in F:
            c4 = [A_[i] for i in f]; e1, e2 = np.subtract(c4[1], c4[0]), np.subtract(c4[-1], c4[0])
            if len(f) == 4: n = np.cross(e1, e2); n = n / (np.linalg.norm(n) + 1e-9); yuz.append((c4, tuple(n), 0, (1, 1, 1), 0, 1, 1, 'panel'))
            else:
                from mathutils.geometry import tessellate_polygon
                ys = c4[0][2]; n = (0, 0, 1 if ys > 2.45 else -1); xs = [p[0] for p in c4]; h_ = [p[1] for p in c4]
                for tr in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in c4]]):
                    t3 = [c4[i] for i in tr]; cr = (t3[1][0] - t3[0][0]) * (t3[2][1] - t3[0][1]) - (t3[1][1] - t3[0][1]) * (t3[2][0] - t3[0][0])
                    if abs(cr) < 1e-6: continue
                    if cr * n[2] < 0: t3.reverse()
                    yuz.append((t3, n, 0, (1, 1, 1), 0, 1, 1, 'kemer'))
    ks = max([f[4] for f in yuz]) + 1; yuz.sort(key=lambda f: f[4])
    düz = [i for i, f in enumerate(yuz) if f[7] != 'kemer']; U_, ds = uvler([yuz[i] for i in düz] + [(((-8, 0, 0), (5, 0, 0), (5, 3.6, 0), (-8, 3.6, 0)), 0, 0, 0, 0, 1, 1, 'panel')] * (2 if kem else 0)); U = dict(zip(düz, U_))
    def kem_uv(p, on): q = U_[len(düz) + (0 if on else 1)]; a_, b_ = (p[0] + 8) / 13, p[1] / 3.6; return [q[0][0] + (q[2][0] - q[0][0]) * a_, q[0][1] + (q[2][1] - q[0][1]) * b_]
    P, Nn, T, C, I, F, Bc, grup = [], [], [], [], [], [], [], []
    for kat in range(ks):
        i0 = len(I)
        for i, f in enumerate(yuz):
            if f[4] != kat: continue
            o = len(P); u = U.get(i) or [kem_uv(p, f[1][2] > 0) for p in f[0]]
            rnd = R.uniform(.86, 1.1) if f[7] in ('wood',) else 1; c = [*renk8([q * rnd * (.9 if rnd != 1 else 1) for q in f[3]]), f[2]]
            for p, t in zip(f[0], u): P.append(dunyaya(ad, p) if 0 else p); Nn.append(f[1]); T.append(t); C.append(c)
            I += [o, o + 1, o + 2] + ([o, o + 2, o + 3] if len(f[0]) == 4 else []); F.append(list(range(o, o + len(f[0])))); al = RENK.get(f[7], f[3] if f[7] in ('odaic', 'room') else (.8, .76, .69)); Bc += [(*al, 1)] * len(f[0])
        # begonvil yaprakları
        for x, y, z, r, rc in (bg if kat == 0 else []):
            e = Euler((R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 6))).to_matrix(); o = len(P); n = (R.uniform(-.6, .6), R.uniform(.1, 1), R.uniform(.1, 1))
            for q in ((-r, 0, 0), (0, -r * .7, 0), (r, 0, 0), (0, r * .7, 0)): v = e @ Vector(q); P.append((x + v.x, y + v.y, z + v.z)); Nn.append(n); T.append((0, 0)); C.append([*renk8(rc), 9])
            I += [o, o + 1, o + 2, o, o + 2, o + 3]
        i1 = len(I)
        for x, y, z, w, h, d, k_ in cam:
            if k_ != kat: continue
            o = len(P); on = d < w; q = [(x, y, z + d / 2), (x + w, y, z + d / 2), (x + w, y + h, z + d / 2), (x, y + h, z + d / 2)] if on else [(x + w / 2, y, z + d), (x + w / 2, y, z), (x + w / 2, y + h, z), (x + w / 2, y + h, z + d)]
            P += q; Nn += [(0, 0, 1) if on else (1, 0, 0)] * 4; T += [(0, 0)] * 4; C += [[255, 255, 255, 10]] * 4; I += [o, o + 1, o + 2, o, o + 2, o + 3]
        grup.append([i0, i1 - i0, i1, len(I) - i1])
    open(f'{outd}/{ad}.bin', 'wb').write(np.array(I, '<u4').tobytes() + paket(P, Nn, T, C, .001))
    META['evler'][ad] = dict(yer=[round(q, 4) for q in yer], indis=len(I), kose=len(P), grup=grup, su=[[round(float(e), 3) for e in q] for q in su], isik=[[round(e, 2) for e in q] for q in lamba])
    print(ad, 'köşe', len(P), 'indis', len(I), 'px/m', round(ds, 1))
    # pişirme sahnesi
    nV = sum(len(f) for f in F); mp = {}; VV = []; UU = []; FF = []
    for f in F: FF.append([len(VV) + i for i in range(len(f))]); VV += [dunyaya(ad, P[i]) for i in f]; UU += [T[i] for i in f]
    hedef(ad, VV, FF, UU, Bc)
    for x, y, z, w, d in su:
        q = [dunyaya(ad, p) for p in ((x, y - .01, z), (x, y - .01, z + d), (x + w, y - .01, z + d), (x + w, y - .01, z))]; mesh('su', [(p[0], -p[2], p[1]) for p in q], [(0, 1, 2, 3)], sum_)
    for x, y, z, w in lamba:
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = 1.6; l.energy = 170 * w; l.color = (1, .62, .32); o = bpy.data.objects.new('l', l); col.objects.link(o); p = dunyaya(ad, (x, y, z)); o.location = (p[0], -p[2], p[1])
# iskele ve teras duvarları (dünya parçası 'cevre'), araziyle aynı ölçek
CEV = []
def dkutu(m, cx, cy, cz, w, h, d, rot):
    CEV.append((m, cx, cy, cz, w, h, d, rot))
FEN = []
def fener(x, z, y=None):
    y = float(yuk(x, z)) if y is None else y; dkutu('metal', x, y + .32, z, .09, .64, .09, 0); dkutu('abajur', x, y + .72, z, .13, .16, .13, 0); FEN.append((x, y + .95, z))
for z in (-43.4, -48.2, -53, -57.8):
    for x in (-1.1, 1.1): fener(x, z, .66)
for ad in YER:
    if ad == 'arsa': continue
    x0, x1, z0, z1 = [f_([p[4][i] for p in PAD if p[1] == YUZ[ad][8][1]]) for i, f_ in enumerate((min, max, min, max))]
    for i in range(6): p = dunyaya(ad, (x0 + (i + .5) * (x1 - x0) / 6, 0, z1 + 1.1)); fener(p[0], p[2])
for i in range(26): dkutu('wood', 0, .62, -41 - i * .72, 2.6, .09, .64, 0)
for z in (-42, -47, -52, -57):
    for x in (-1.15, 1.15): dkutu('wood', x, -.4, z, .18, 3.2, .18, 0)
for i in range(12): dkutu('stone', 0, max(.2, float(yuk(0, -59.8 - i * .85)) - .42), -59.8 - i * .85, 2.6, 1.1, .87, 0)
for rr, a0, a1 in ((101, -118, -72), (99, -46, -12), (102, 12, 44), (100, 62, 116), (113, -80, -30), (116, -8, 60), (128, -112, -50), (131, 20, 100)):
    n = int(math.radians(a1 - a0) * rr / 2.2)
    for i in range(n):
        t = math.radians(a0 + (i + .5) * (a1 - a0) / n); r2 = rr + 5 * (float(gur(i * .09, rr, 1, 2)) - .5); x, z = r2 * math.sin(t), -r2 * math.cos(t); h = float(yuk(x, z)); dkutu('masonry', x, h - .25, z, 2.5, 2.0 + .16 * math.sin(i * 2.3), .6, t)
yz = []
for m, cx, cy, cz, w, h, d, rot in CEV:
    c, s_ = math.cos(rot), math.sin(rot); lg = int(np.argmax((w, h, d)))
    for ax in range(3):
        for sd in (0, 1):
            if ax == 1 and not sd: continue
            e = (w, h, d); r = [t for t in range(3) if t != ax]; o = [0, 0, 0]; o[ax] = 1 if sd else -1; c4 = []
            for u, v in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)): p = [0, 0, 0]; p[ax] = o[ax] * e[ax] / 2; p[r[0]] = u * e[r[0]]; p[r[1]] = v * e[r[1]]; c4.append(p)
            if np.dot(np.cross(np.subtract(c4[1], c4[0]), np.subtract(c4[3], c4[0])), o) < 0: c4.reverse()
            W = lambda p: (cx + p[0] * c - p[2] * s_, cy + p[1], cz + p[0] * s_ + p[2] * c); yz.append(([W(p) for p in c4], (o[0] * c - o[2] * s_, o[1], o[0] * s_ + o[2] * c), LAY.get(m, 8) + 16 * lg, (1, 1, 1) if m in LAY else RENK[m], 0, 1, 1, m))
U, ds = uvler(yz); P, Nn, T, C, I, F, Bc = [], [], [], [], [], [], []
for f, u in zip(yz, U):
    o = len(P); P += f[0]; Nn += [f[1]] * 4; T += u; C += [[*renk8(f[3]), f[2]]] * 4; I += [o, o + 1, o + 2, o, o + 2, o + 3]; F.append([o, o + 1, o + 2, o + 3]); Bc += [(*RENK[f[7]], 1)] * 4
open(f'{outd}/cevre.bin', 'wb').write(np.array(I, '<u4').tobytes() + paket(P, Nn, T, C, .005)); META['cevre'] = dict(indis=len(I), kose=len(P)); hedef('cevre', P, F, T, Bc); print('çevre', len(P), ds)
# arazi: kutupsal ağ
nt, nr = 420, 120; TH = np.radians(np.linspace(-150, 150, nt)); q = np.linspace(0, 1, nr); RR = 50 + 200 * (q * .45 + q ** 2.6 * .55)
tt, rr = np.meshgrid(TH, RR); X, Z = rr * np.sin(tt), -rr * np.cos(tt); Y = yuk(X, Z); e = .4
Nx, Nz = -(yuk(X + e, Z) - yuk(X - e, Z)) / (2 * e), -(yuk(X, Z + e) - yuk(X, Z - e)) / (2 * e)
UVt = np.stack([(tt / TH[-1] + 1) / 2, (rr - 50) / 200], -1).reshape(-1, 2); P = np.stack([X, Y, Z], -1).reshape(-1, 3); Nn = np.stack([Nx, np.ones_like(Nx), Nz], -1).reshape(-1, 3)
F = [[j * nt + i, j * nt + i + 1, (j + 1) * nt + i + 1, (j + 1) * nt + i] for j in range(nr - 1) for i in range(nt - 1)]; F = [f for f in F if max(P[i][1] for i in f) > -3.42]
I = [i for f in F for i in (f[0], f[1], f[2], f[0], f[2], f[3])]
gr = np.clip(gur(P[:, 0], P[:, 2], .06, 21) * .7 + gur(P[:, 0], P[:, 2], .4, 22) * .3, 0, 1); C = np.stack([gr * 255, gr * 0, gr * 0, gr * 0 + 11], -1).astype('u1')
kul = np.unique(I); yeni = np.full(len(P), -1); yeni[kul] = np.arange(len(kul)); I = yeni[I]
open(f'{outd}/arazi.bin', 'wb').write(np.array(I, '<u4').tobytes() + paket(P[kul], Nn[kul], UVt[kul], C[kul], .01)); META['arazi'] = dict(indis=len(I), kose=len(kul)); print('arazi', len(kul), len(I))
hedef('arazi', P.tolist(), F, [UVt[i] for f in F for i in f], [(.20, .155, .095, 1)] * (4 * len(F)))
# bitkiler: x y z boy dönüş ton tür(0 zeytin, 1 servi, 2 çalı)
BIT = []
for ad, v in YUZ.items():
    for x, y, z, h, rz in v[4]: BIT.append((*dunyaya(ad, (x, y, z)), h, rz, R.random(), 0))
    for x, y, z, h in v[5]: BIT.append((*dunyaya(ad, (x, y, z)), h * 1.3, R.uniform(0, 6), R.random(), 2))
def bos(x, z, pay):
    for t_, X_, _, Z_, (x0, x1, z0, z1, _) in PAD:
        c, s_ = math.cos(t_), math.sin(t_); dx, dz = x - X_, z - Z_; lx, lz = dx * c + dz * s_, -dx * s_ + dz * c
        if x0 - pay < lx < x1 + pay and z0 - pay < lz < z1 + pay: return False
    return True
def ek(n, tur, r0, r1, boy, pay, kume=0):
    say = 0
    while say < n:
        t = math.radians(R.uniform(-128, 128)); r = r0 + (r1 - r0) * R.random() ** 1.35; x, z = r * math.sin(t), -r * math.cos(t)
        if not bos(x, z, pay) or (abs(x) < 2.6 and r < 72) or (kume and float(gur(x, z, .05, 31)) < kume): continue
        y = float(yuk(x, z))
        if y < 1.3: continue
        BIT.append((x, y - .1, z, R.uniform(*boy), R.uniform(0, 6.28), R.random(), tur)); say += 1
ek(300, 0, 66, 190, (3.0, 5.4), 3, .40)
for rr, a0, a1 in ((107, -44, -14), (112, -44, -14), (109, 14, 42), (114, 14, 42), (107, 64, 92)):      # zeytinlik sıraları
    for i in range(int(math.radians(a1 - a0) * rr / 5.5)):
        t = math.radians(a0) + i * 5.5 / rr; x, z = (rr + R.uniform(-.5, .5)) * math.sin(t), -(rr + R.uniform(-.5, .5)) * math.cos(t)
        if bos(x, z, 2.5): BIT.append((x, float(yuk(x, z)) - .1, z, R.uniform(3.4, 4.4), R.uniform(0, 6), R.random(), 0))
for g_ in range(24):
    while True:
        t = math.radians(R.uniform(-122, 122)); r = R.uniform(90, 165); x, z = r * math.sin(t), -r * math.cos(t)
        if bos(x, z, 5): break
    for i in range(R.randint(2, 5)): a_ = x + R.uniform(-3, 3); b_ = z + R.uniform(-3, 3); BIT.append((a_, float(yuk(a_, b_)) - .1, b_, R.uniform(6.5, 11), 0, R.random(), 1))
for ad, dx in (('koy', 12.6), ('tas', 16.2), ('avlu', -12), ('revak', 12), ('teras', 12.4), ('bag', -12.4)):
    for i in range(3): p = dunyaya(ad, (dx + R.uniform(-.5, .5), 0, -5 + i * 2.6)); BIT.append((p[0], float(yuk(p[0], p[2])) - .1, p[2], R.uniform(7, 9.5), 0, R.random(), 1))
ek(2500, 2, 62, 200, (.5, 1.5), .6, .26)
def onde(x, z):        # evle deniz arasında, manzarayı kapatan ağaç
    for ad, v in YUZ.items():
        t_, X_, _, Z_ = v[8]; q = [p[4] for p in PAD if p[1] == X_]; c, s_ = math.cos(t_), math.sin(t_); dx, dz = x - X_, z - Z_; lx, lz = dx * c + dz * s_, -dx * s_ + dz * c
        if max(p[3] for p in q) - 1 < lz < 40 and min(p[0] for p in q) - 1 < lx < max(p[1] for p in q) + 1 and np.hypot(x, z) < 84: return True
    return False
evin = sum(len(v[4]) for v in YUZ.values()) + sum(len(v[5]) for v in YUZ.values()); BIT = BIT[:evin] + [b for b in BIT[evin:] if b[6] == 2 or not onde(b[0], b[2])]
np.array(BIT, '<f4').tofile(f'{outd}/bitki.bin'); META['bitki'] = len(BIT); CZ = [(-7, 0, -5, 11, 3, 6.4), (4, 0, -4, 3.6, 3.3, 7), (-7, 3, -5, 6, 3, 6.4), (-6, .1, 1.4, 3.2, 2.4, 0), (-2, .1, 1.4, 3.2, 2.4, 0), (4.8, .8, 3, 2, 1.7, 0), (-6, 3.4, 1.4, 3.6, 2.2, 0), (-7, 0, 1.4, 6.5, 2.6, 2.6), (.6, .05, 4.2, 6.6, 0, 2.6)] + [(-7 + i * .8, 2.6, 1.3, 0, 0, 2.9) for i in range(1, 8)]
SG = []
for x, y, z, w_, h_, d_ in CZ:
    for ax in range(3):
        e_ = [w_, h_, d_]; r_ = [t for t in range(3) if t != ax]
        if not e_[ax]: continue
        for u in (0, 1):
            for v in (0, 1):
                a_ = [x, y, z]; a_[r_[0]] += u * e_[r_[0]]; a_[r_[1]] += v * e_[r_[1]]; b_ = list(a_); b_[ax] += e_[ax]; k_ = [round(q, 2) for q in (*a_, *b_)]
                if k_ not in SG: SG.append(k_)
META['cizgi'] = SG
META['fener'] = [[round(x, 2), round(y - .23, 2), round(z, 2)] for x, y, z in FEN]
json.dump(META, open(f'{outd}/dunya.json', 'w'), separators=(',', ':')); print('bitki', len(BIT))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.5); me = bpy.data.meshes.new('top'); bm.to_mesh(me); me.materials.append(govde)
for x, y, z, h, _, _, t in BIT:
    o = bpy.data.objects.new('b', me); col.objects.link(o); o.location = (x, -z, y + h * (.66 if t == 0 else .52 if t == 1 else .35)); o.scale = ((h * .78, h * .78, h * .5) if t == 0 else (h * .15, h * .15, h) if t == 1 else (h * .9, h * .9, h * .6))
bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, 0)); bpy.context.object.data.materials.append(matb('deniz', (.02, .05, .06)))
for x, y, z in FEN:
    l = bpy.data.lights.new('f', 'POINT'); l.energy = 34; l.color = (1, .60, .28); l.shadow_soft_size = .12; o = bpy.data.objects.new('f', l); col.objects.link(o); o.location = (x, -z, y)
# ışık: denizden, soldan gelen alçak güneş ve akşam göğü
l = bpy.data.lights.new('g', 'SUN'); l.energy = 4.6; l.angle = math.radians(1.4); l.color = (1, .55, .27); o = bpy.data.objects.new('g', l); col.objects.link(o); GD = Vector((-.80, .19, .56)).normalized(); o.rotation_euler = Vector((GD.x, -GD.z, GD.y)).to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.46, .60, .86, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 4; S.cycles.use_adaptive_sampling = False; S.render.bake.margin = 3; S.render.bake.margin_type = 'EXTEND'; S.cycles.sample_clamp_indirect = 6; S.render.use_persistent_data = True
if SPP:
    for ad, (o, im) in HED.items():
        if only and ad not in only: continue
        t = time.time(); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}); q = np.empty(N * N * 4, 'f4'); im.pixels.foreach_get(q); np.save(f'{outd}/L-{ad}.npy', q.reshape(N, N, 4)[:, :, :3].astype('f2')); print('IŞIK', ad, round(time.time() - t, 1), flush=True)
