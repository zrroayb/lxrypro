"""Kat planları: python plan.py  ->  content/plans.json
Dış duvarlar, camlar, havuz ve pergola maketin kendisinden (maket.py) kesilir; iç bölme, kapı, merdiven ve eşya aşağıda elle yerleştirilir.
Ölçü birimi metre, evin önü aşağıda. Bütün çizgiler hazır yol olarak yazılır, components/Plan.tsx boyar."""
import json, math, os
from unittest.mock import MagicMock
HERE = os.path.dirname(os.path.abspath(__file__)); D = '/tmp/claude-0/s/061202524305/scratchpad/'
src = open(HERE + '/maket.py').read(); body = src[src.index('Q = {}'):src.index('EV = dict(')]
T = []; ns = dict(M=MagicMock(), mat=MagicMock(), bpy=MagicMock(), math=math, json=json, D=D, R=MagicMock(uniform=lambda a, b: (a + b) / 2), bush=[(0, 1)], put=MagicMock(), T1=(0, 1), T2=(0, 1), Vector=MagicMock(), Euler=MagicMock(), mesh=MagicMock(), lf=0)
exec(body, ns); ns['agac'] = lambda t, x, z, h, rz, y=0: T.append((x, z, h, y)); ns['begonvil'] = lambda *a, **k: 0
def kemer(x0, x1, z, y0, y1, th, m, genis, ayak=.42, aks=1.75):
    x = x0; ns['k'](m, x, x + ayak, y0, y1, z, z + th); x += ayak
    for g in genis: x += g; ns['k'](m, x, x + ayak, y0, y1, z, z + th); x += ayak
    return x
ns['kemer'] = kemer
def ev(ad): ns['Q'].clear(); T.clear(); ns['LAMBA'].clear(); ns[ad](); return {m: [q[:6] for q in L] for m, L in ns['Q'].items()}, list(T)

n = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
def rect(x0, x1, z0, z1): return f'M{n(x0)} {n(z0)}H{n(x1)}V{n(z1)}H{n(x0)}Z'
def circ(x, z, r): return f'M{n(x - r)} {n(z)}a{n(r)} {n(r)} 0 1 0 {n(2 * r)} 0a{n(r)} {n(r)} 0 1 0 {n(-2 * r)} 0Z'
# eşya: her biri ince çizgi yolu döndürür
def yatak(x0, x1, z0, z1, bas):
    """bas: başucu tarafı u/a/s/g (üst, alt, sol, sağ)"""
    o = rect(x0, x1, z0, z1); w, h = x1 - x0, z1 - z0
    if bas in 'ua':
        s = 1 if bas == 'u' else -1; z = z0 if s > 0 else z1; o += ''.join(rect(a, a + w / 2 - .16, min(z + s * .1, z + s * .5), max(z + s * .1, z + s * .5)) for a in (x0 + .08, x0 + w / 2 + .08)); return o + f'M{n(x0)} {n(z + s * .68)}H{n(x1)}'
    s = 1 if bas == 's' else -1; x = x0 if s > 0 else x1; o += ''.join(rect(min(x + s * .1, x + s * .5), max(x + s * .1, x + s * .5), a, a + h / 2 - .16) for a in (z0 + .08, z0 + h / 2 + .08)); return o + f'M{n(x + s * .68)} {n(z0)}V{n(z1)}'
def koltuk(x0, x1, z0, z1, sirt):
    t = .22; return rect(x0, x1, z0, z1) + {'u': f'M{n(x0)} {n(z0 + t)}H{n(x1)}', 'a': f'M{n(x0)} {n(z1 - t)}H{n(x1)}', 's': f'M{n(x0 + t)} {n(z0)}V{n(z1)}', 'g': f'M{n(x1 - t)} {n(z0)}V{n(z1)}'}[sirt]
def masa(x0, x1, z0, z1, k):
    o = rect(x0, x1, z0, z1); s = (x1 - x0) / k
    for i in range(k): c = x0 + (i + .5) * s; o += rect(c - .21, c + .21, z0 - .42, z0 - .06) + rect(c - .21, c + .21, z1 + .06, z1 + .42)
    return o
def tezgah(x0, x1, z0, z1): w, h = x1 - x0, z1 - z0; e = (lambda a: (x0 + w * a, z0 + h / 2)) if w > h else (lambda a: (x0 + w / 2, z0 + h * a)); a, b = e(.22), e(.72); return rect(x0, x1, z0, z1) + rect(a[0] - .22, a[0] + .22, a[1] - .2, a[1] + .2) + ''.join(circ(b[0] + i, b[1] + j, .09) for i in (-.13, .13) for j in (-.13, .13))
def dus(x0, x1, z0, z1): return rect(x0, x1, z0, z1) + f'M{n(x0)} {n(z0)}L{n(x1)} {n(z1)}M{n(x0)} {n(z1)}L{n(x1)} {n(z0)}'
def klozet(x, z, y):
    a, b = {'u': (0, 1), 'a': (0, -1), 's': (1, 0), 'g': (-1, 0)}[y]; r = (lambda p, q, w: rect(x - w, x + w, min(z + p * b, z + q * b), max(z + p * b, z + q * b))) if b else (lambda p, q, w: rect(min(x + p * a, x + q * a), max(x + p * a, x + q * a), z - w, z + w)); return r(0, .18, .2) + circ(x + a * .4, z + b * .4, .19)
def lavabo(x0, x1, z0, z1): return rect(x0, x1, z0, z1) + circ((x0 + x1) / 2, (z0 + z1) / 2, .16)
def merdiven(x0, x1, z0, z1, yon):
    """yon: çıkış yönü; ince basamak çizgileri ve ok"""
    o = rect(x0, x1, z0, z1); L = x1 - x0 if yon in 'sg' else z1 - z0; k = round(L / .28); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    for i in range(1, k): q = i / k; o += f'M{n(x0 + (x1 - x0) * q)} {n(z0)}V{n(z1)}' if yon in 'sg' else f'M{n(x0)} {n(z0 + (z1 - z0) * q)}H{n(x1)}'
    a = {'s': ((x1 - .12, cz), (x0 + .15, cz), (.2, -.15), (.2, .15)), 'g': ((x0 + .12, cz), (x1 - .15, cz), (-.2, -.15), (-.2, .15)), 'u': ((cx, z1 - .12), (cx, z0 + .15), (-.15, .2), (.15, .2)), 'a': ((cx, z0 + .12), (cx, z1 - .15), (-.15, -.2), (.15, -.2))}[yon]
    (p, q, u, v) = a; return o + f'M{n(p[0])} {n(p[1])}L{n(q[0])} {n(q[1])}M{n(q[0] + u[0])} {n(q[1] + u[1])}L{n(q[0])} {n(q[1])}L{n(q[0] + v[0])} {n(q[1] + v[1])}'
W = .14
def bol(eks, p, a, b, *kapi):
    """iç bölme: eks 'x' z=p boyunca, 'z' x=p boyunca. kapi: (baş, son, menteşe 0|1, açılış -1|1 | 0 kapısız geçit) -> dolu yol, kapı yolu"""
    dolu, ince = '', ''; q = a
    R_ = (lambda u, v: rect(u, v, p - W / 2, p + W / 2)) if eks == 'x' else (lambda u, v: rect(p - W / 2, p + W / 2, u, v))
    for k0, k1, m, s in sorted(kapi):
        if k0 > q: dolu += R_(q, k0)
        q = k1; ince += kapi_(eks, p, k0, k1, m, s)
    return dolu + (R_(q, b) if b > q else ''), ince
def kapi_(eks, p, k0, k1, m, s):
    if not s: return ''
    r = k1 - k0; h, d = (k1, k0) if m else (k0, k1); sw = int((s > 0) == (m == 0)) if eks == 'x' else int((s > 0) != (m == 0))
    return f'M{n(h)} {n(p)}V{n(p + s * r)}A{n(r)} {n(r)} 0 0 {1 - sw} {n(d)} {n(p)}' if eks == 'x' else f'M{n(p)} {n(h)}H{n(p + s * r)}A{n(r)} {n(r)} 0 0 {1 - sw} {n(p)} {n(d)}'

# oda: (ad, [dikdörtgenler x0 x1 z0 z1], numaranın yeri)
KOYZ = dict(y=1.2, oda=[('living', [(-7.7, -.62, -4.85, 3.95)], (-5.2, .6)), ('kitchen', [(-.48, 7.5, -4.85, -.77)], (2.9, -2.1)), ('hall', [(-.48, 2.4, -.63, 3.95), (2.4, 4.06, -.63, 1.06)], (1.6, 1.4)), ('bath', [(2.54, 4.06, 1.2, 3.95)], (3.62, 2.2)), ('guest', [(4.2, 7.5, -.63, 3.95)], (5.2, 2.6))],
    bolme=[bol('z', -.55, -4.85, 3.95, (-2.4, -1.2, 0, 0)), bol('x', -.7, -.48, 7.5, (.75, 2.15, 0, 0)), bol('z', 2.47, 1.13, 3.95), bol('x', 1.13, 2.4, 4.13, (2.65, 3.45, 0, -1)), bol('z', 4.13, -.63, 3.95, (-.4, .45, 1, 1))],
    ek=kapi_('x', 4.1, .42, 1.6, 0, -1), merdiven=merdiven(-.45, .5, -.6, 2.6, 'u'),
    esya=koltuk(-6.9, -4.1, -4.3, -3.4, 'u') + koltuk(-7.4, -6.5, -2.9, -1.1, 's') + rect(-5.9, -4.5, -2.7, -1.9) + masa(-4.9, -2.7, 1.5, 2.5, 3) + tezgah(-.4, .22, -4.7, -2.7) + rect(1.4, 4, -3.3, -2.5) + masa(5, 7, -2.9, -2, 3) + yatak(5.7, 7.4, .35, 2.4, 'g') + dus(2.6, 3.99, 3.05, 3.9) + klozet(2.56, 2.5, 's') + lavabo(2.58, 3.02, 1.35, 1.9))
KOYU = dict(y=4.4, oda=[('bedroom', [(-.3, 3.13, -4.85, -1)], (.4, -3.9)), ('master', [(3.27, 7.5, -4.85, -1)], (4, -4.1)), ('landing', [(-.3, 2, -.86, 2.9), (2, 4.27, -.86, .26)], (1.35, 1.2)), ('bath', [(2.14, 4.27, .4, 2.9)], (2.75, 2.2)), ('bedroom', [(4.41, 7.5, -.86, 2.9)], (6.4, 2.45))],
    bolme=[bol('x', -.93, -.3, 7.5, (1, 1.85, 0, -1), (3.4, 4.22, 0, -1)), bol('z', 3.2, -4.85, -1), bol('z', 2.07, .33, 2.9), bol('x', .33, 2, 4.34, (3.2, 4, 1, 1)), bol('z', 4.34, -.86, 2.9, (-.66, .16, 0, 1))],
    ek='', merdiven=merdiven(-.27, .6, -.6, 2.6, 'u'),
    esya=yatak(1.1, 3.1, -4, -2.2, 'g') + yatak(5.4, 7.4, -4.3, -2.7, 'g') + yatak(5.5, 7.4, .4, 2, 'g') + rect(4.45, 5, 1, 2.8) + dus(2.2, 3.1, 1.95, 2.85) * 0 + dus(3.3, 4.22, 1.95, 2.85) + klozet(2.16, 1.1, 's') + lavabo(2.2, 2.65, 1.4, 1.95) * 0 + rect(6.9, 7.45, -.8, .1) * 0)
EV = {
 'koy': dict(kutu=(-12.4, 9.1, -6.2, 9.2), kat=[KOYZ, KOYU]),
 'tas': dict(kaynak='koy', kutu=(-12.4, 9.1, -6.2, 9.2), kat=[KOYZ, KOYU]),
 'yamac': dict(kaynak='koy', kutu=(-12.4, 9.1, -6.2, 9.2), kat=[KOYZ, KOYU]),
 'bag': dict(kutu=(-9, 9, -5, 7.4), kat=[dict(y=1.2, oda=[('livingKitchen', [(-7.68, 1.68, -3.68, 1.08)], (-1.9, -.4)), ('hall', [(2.32, 4.18, -2.88, -1.12)], (3.3, -2.35)), ('bath', [(4.32, 7.28, -2.88, -1.12)], (5.95, -1.65)), ('master', [(2.32, 7.28, -.98, 2.28)], (3, 1.6))],
     delik=[(1.6, 2.4, -2.55, -1.65)], bolme=[bol('x', -1.05, 2.32, 7.28, (2.55, 3.4, 0, 1)), bol('z', 4.25, -2.88, -1.05, (-2.1, -1.3, 1, 1))], ek=kapi_('x', 0, 0, 0, 0, 0), merdiven='',
     esya=koltuk(-6.9, -4.6, -3.5, -2.6, 'u') + koltuk(-7.5, -6.6, -2.2, -.6, 's') + rect(-5.9, -4.7, -1.9, -1.2) + masa(-1.4, .6, -1.9, -1, 3) * 0 + tezgah(-3.4, 1.3, -3.62, -3) + rect(-2.4, .4, -2, -1.2) + masa(-5.5, -3.1, 2.5, 3.5, 3) + yatak(5.2, 7.2, -.4, 1.4, 'g') + dus(6.4, 7.25, -2.83, -1.9) + klozet(5.7, -2.86, 'u') + lavabo(4.6, 5.15, -2.85, -2.4))]),
 'avlu': dict(kutu=(-9, 9, -8, 8), kat=[dict(y=1.2, oda=[('livingKitchen', [(-7.28, 7.28, -6.48, -2.92)], (1.1, -3.7)), ('bath', [(-7.28, -5.17, -2.28, 1.58)], (-6.6, 1.1)), ('master', [(-7.28, -3.92, 1.72, 6.28)], (-4.6, 5.6)), ('bath', [(5.17, 7.28, -2.28, 1.58)], (6.6, 1.1)), ('bedroom', [(3.92, 7.28, 1.72, 6.28)], (4.6, 5.6)), ('court', [(-3.6, 3.6, -2.6, 6.6)], (-1.2, 6))],
     delik=[(-5, -4.1, -3, -2.2), (4.1, 5, -3, -2.2)], yer=[(-5.1, -3.8, -3, 1.7), (3.8, 5.1, -3, 1.7)], bolme=[bol('z', -5.1, -2.28, 1.65, (-.2, .62, 0, -1)), bol('x', 1.65, -7.28, -3.92, (-4.92, -4.08, 0, 1)), bol('z', 5.1, -2.28, 1.65, (-.2, .62, 0, 1)), bol('x', 1.65, 3.92, 7.28, (4.08, 4.92, 1, 1))], ek='', merdiven=merdiven(-5.2, -2, -6.42, -5.5, 's'),
     esya=tezgah(-7.22, -6.6, -5.9, -3.2) + masa(-4.4, -2.2, -4.3, -3.5, 3) * 0 + rect(-5.6, -4, -4.6, -3.9) + koltuk(3.2, 5.8, -6.35, -5.45, 'u') + koltuk(6.2, 7.1, -5.1, -3.3, 'g') + rect(3.8, 5.2, -4.9, -4.2) + masa(-1.4, .7, -5.7, -4.8, 3) + yatak(-7.22, -5.2, 2.9, 4.7, 's') + yatak(5.2, 7.22, 2.9, 4.7, 'g') + dus(-7.23, -6.2, -2.23, -1.2) + klozet(-7.26, .3, 's') + lavabo(-5.95, -5.3, -2.23, -1.75) + dus(6.2, 7.23, -2.23, -1.2) + klozet(7.26, .3, 'g') + lavabo(5.3, 5.95, -2.23, -1.75)),
   dict(y=4.4, oda=[('study', [(-7.28, -1.72, -6.48, -2.92)], (-3.2, -4.3))], bolme=[('', '')], ek='', merdiven=merdiven(-5.2, -2, -6.42, -5.5, 's'), esya=rect(-5.5, -3.7, -3.9, -3.2) * 0 + rect(-7.2, -6.5, -4.6, -3) + rect(-6.4, -5.9, -4.05, -3.55) + koltuk(-4.9, -3.2, -3.85, -3.05, 'a') * 0 + rect(-1.78 - .4, -1.78, -6.4, -5.9) * 0)]),
 'teras': dict(kutu=(-9.8, 9, -8.4, 9.2), kat=[dict(y=1.2, oda=[('guest', [(-8.28, -4, 1.2, 4.88)], (-4.6, 1.8)), ('bath', [(-3.86, -1.77, 1.2, 2.73)], (-2.2, 2.3)), ('sitting', [(-3.86, 1.08, 2.87, 4.88), (-1.63, 1.08, 1.2, 2.87)], (-2.9, 4))],
     bolme=[bol('z', -3.93, 1.2, 4.88, (3, 3.85, 0, -1)), bol('z', -1.7, 1.2, 2.87, (1.35, 2.15, 1, 1)), bol('x', 2.8, -3.86, -1.63)], ek='', merdiven=merdiven(3, 5, 1.2, 4.6, 'u'), toprak=(-9.8, 9, -1.2, .88), ust=-1.2, delik=[(-9, 2, -1, .88)], duvar=rect(-8.6, 1.4, .88, 1.2),
     esya=yatak(-8.2, -6.2, 2.1, 3.9, 's') + koltuk(-1.3, .9, 1.28, 2.1, 'u') + rect(-.9, .5, 2.6, 3.2) + dus(-3.82, -2.95, 1.24, 2.1) + klozet(-2.5, 1.22, 'u') + lavabo(-3.8, -3.3, 2.28, 2.7)),
   dict(y=3.9, oda=[('livingKitchen', [(-.13, 7.28, -7.08, -1.92)], (1, -3)), ('hall', [(-2.53, -.27, -4.46, -1.92)], (-1.4, -2.7)), ('bath', [(-2.53, -.27, -7.08, -4.6)], (-.7, -5.1)), ('master', [(-6.68, -2.67, -7.08, -1.92)], (-3.3, -6.4))],
     bolme=[bol('z', -.2, -7.08, -1.92, (-3.9, -2.9, 0, 0)), bol('z', -2.6, -7.08, -1.92, (-4.3, -3.45, 0, -1)), bol('x', -4.53, -2.53, -.27, (-2.2, -1.4, 0, -1))], ek='', merdiven=merdiven(3, 5, 1.2, 4.6, 'u'), havuzust=True,
     esya=tezgah(.1, 3.6, -7.02, -6.4) + rect(.9, 3, -5.5, -4.7) + koltuk(4.7, 7.1, -7, -6.1, 'u') + rect(5.2, 6.6, -5.5, -4.8) + masa(4, 6.2, -3.5, -2.7, 3) + yatak(-6.62, -4.6, -5.5, -3.7, 's') + dus(-1.2, -.31, -7.04, -6.1) + klozet(-1.7, -7.06, 'u') + lavabo(-2.5, -2.05, -6.6, -6))]),
 'revak': dict(kutu=(-9.2, 9.4, -6, 7.4), kat=[dict(y=1.2, oda=[('livingKitchen', [(-7.68, 3.33, -4.68, -.92)], (-2.9, -2)), ('hall', [(3.97, 5.2, -4.68, -2.77)], (4.5, -4.1)), ('bath', [(5.34, 8.08, -4.68, -2.77)], (6.3, -3.3)), ('master', [(3.97, 8.08, -2.63, 1.08)], (4.6, .4)), ('arcade', [(-7.58, 3.65, -.6, 2.2)], (-6.4, .9))],
     delik=[(3.25, 4.05, -3.65, -2.85)], bolme=[bol('x', -2.7, 3.97, 8.08, (4.1, 4.95, 0, 1)), bol('z', 5.27, -4.68, -2.7, (-4.3, -3.5, 0, 1))], ek='', merdiven=merdiven(-.9, 2.3, -4.62, -3.7, 's'),
     esya=koltuk(-7.6, -6.7, -3.6, -1.6, 's') + koltuk(-6.2, -4, -4.6, -3.7, 'u') + rect(-5.9, -4.6, -2.9, -2.2) + masa(-.3, 2, -2.6, -1.7, 3) + tezgah(-3.3, -1.3, -4.62, -4) + yatak(6, 8, -1.9, -.1, 'g') + dus(7.1, 8.04, -4.64, -3.7) + klozet(6.6, -4.66, 'u') + lavabo(5.5, 6.05, -4.64, -4.2) * 0 + masa(-4.4, -2.2, .3, 1.2, 3)),
   dict(y=4.4, oda=[('bedroom', [(-3.08, 1.2, -3.43, -.92), (-3.08, -2.02, -4.68, -3.43)], (-.35, -1.5)), ('landing', [(-1.88, 3.33, -4.68, -3.57)], (2.8, -4.15)), ('bath', [(1.34, 3.33, -3.43, -.92)], (1.9, -2.9))],
     bolme=[bol('x', -3.5, -2.02, 3.33, (-1.85, -1.05, 1, 1)), bol('z', -1.95, -4.68, -3.43), bol('z', 1.27, -3.43, -.92, (-2.4, -1.6, 0, -1))], ek='', merdiven=merdiven(-.9, 2.3, -4.62, -3.7, 's'),
     esya=yatak(-3.02, -1.1, -2.9, -1.2, 's') + dus(2.4, 3.29, -1.86, -.97) + klozet(3.31, -2.4, 'g') + lavabo(1.4, 1.85, -1.55, -1))]),
}
DOLU, CAM = ('panel', 'masonry', 'stone'), ('glass',)
def cikar(b, d):
    """kutudan geçidi keser"""
    x, z, w, e = b; X, Z = x + w, z + e; a0, a1, c0, c1 = d
    if a0 >= X or a1 <= x or c0 >= Z or c1 <= z: return [b]
    return [(p, r, q - p, s - r) for p, q, r, s in ((x, max(x, a0), z, Z), (min(X, a1), X, z, Z), (max(x, a0), min(X, a1), z, max(z, c0)), (max(x, a0), min(X, a1), min(Z, c1), Z)) if s - r > .01 and q - p > .01]
out = {}
for ad, E in EV.items():
    Q, A = ev(E.get('kaynak', ad)); x0, x1, z0, z1 = E['kutu']; F = []
    for kat, K in enumerate(E['kat']):
        y = K['y']; dolu, cam, su, dis, per, zem = '', '', '', '', '', ''
        icinde = lambda b: b[0] + b[2] > x0 and b[0] < x1 and b[1] + b[3] > z0 and b[1] < z1
        for m, L in Q.items():
            for q in L:
                b = (q[0], q[2], q[3], q[5]); u, v = q[1], q[1] + q[4]
                if not icinde(b): continue
                kes = u <= y < v
                if m in DOLU and kes:
                    if K.get('toprak') and b[2] > 15: continue
                    if m == 'stone' and K.get('toprak'): continue
                    P = [b]
                    for d in K.get('delik', ()): P = [r for p in P for r in cikar(p, d)]
                    dolu += ''.join(rect(p[0], p[0] + p[2], p[1], p[1] + p[3]) for p in P)
                elif m in CAM and kes and (b[2] > .3 or b[3] > .3): cx, cz = b[0] + b[2] / 2, b[1] + b[3] / 2; cam += (f'M{n(b[0])} {n(cz - .06)}h{n(b[2])}m0 .12h{n(-b[2])}' if b[2] > b[3] else f'M{n(cx - .06)} {n(b[1])}v{n(b[3])}m.12 0v{n(-b[3])}')
                elif m == 'wood' and kes and max(b[2], b[3]) < .25 and (kat == 0 or ad == 'teras'): dolu += rect(b[0], b[0] + b[2], b[1], b[1] + b[3])      # direkler
                elif m == 'wood' and v > y + 1.2 and v < y + 2.6 and b[2] < .1 and b[3] > 1.4 and (kat == 0 or ad == 'teras'): per += f'M{n(b[0] + .035)} {n(b[1])}v{n(b[3])}'
                elif m == 'su' and E.get('havuz', True) and (abs(v) < .3 if kat == 0 else ad == 'teras' and v > 2): su += rect(b[0], b[0] + b[2], b[1], b[1] + b[3])
        if ad == 'teras' and kat: zem = rect(-8.6, 1.4, -.6, 5.2) + rect(-10, 10, -8.4, 1.25)
        bolme = ''.join(b[0] for b in K['bolme']); kapi = ''.join(b[1] for b in K['bolme']) + K['ek']
        rooms = [dict(name=o, path=''.join(rect(*r) for r in R_), at=[round(v, 2) for v in p], area=round(sum((r[1] - r[0]) * (r[3] - r[2]) for r in R_))) for o, R_, p in K['oda']]
        agac = [[x, z, round(h * .3, 2)] for x, z, h, yy in A if kat == 0 and x0 < x - 1 and x + 1 < x1 and z0 < z - 1 and z + 1 < z1 and yy < 1]
        kk = [x0, K.get('ust', z0), x1, z1]
        if kat and ad != 'teras':      # üst kat: yalnız evin kendisi
            B = [r for _, R_, _ in K['oda'] for r in R_]; kk = [min(r[0] for r in B) - 1.1, min(r[2] for r in B) - 1.1, max(r[1] for r in B) + 1.1, max(r[3] for r in B) + 1.1]
            if ad in ('koy', 'tas', 'yamac'): kk[0], kk[3] = -3.1, 5.4
        F.append(dict(box=[round(v, 2) for v in (kk[0], kk[1], kk[2] - kk[0], kk[3] - kk[1])], base=''.join(rect(a - .3, b + .3, c - .3, e + .3) for o, R_, _ in K['oda'] if o not in ('court', 'arcade') for a, b, c, e in R_) + ''.join(rect(*q) for q in K.get('yer', ())), rooms=rooms, wall=dolu + K.get('duvar', '') + bolme, glass=cam, door=kapi, stair=K['merdiven'], things=K['esya'], water=su, beams=per, ground=zem, earth=rect(*K['toprak']) if K.get('toprak') else '', trees=''.join(circ(*a) for a in agac)))
    out[ad] = F
json.dump(out, open(HERE + '/../../content/plans.json', 'w'), separators=(',', ':'))
print({k: [[(r['name'], r['area']) for r in f['rooms']] for f in v] for k, v in out.items()}, os.path.getsize(HERE + '/../../content/plans.json') // 1024, 'KB')
