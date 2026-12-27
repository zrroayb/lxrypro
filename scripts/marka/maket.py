"""Ana sayfadaki maketler: yedi ev, karanlık bir sergi odasında tek tek, saydam zeminle.
VENV python maket.py <çıktı klasörü> <en> <boy> <örnek> <ev,ev…> <açı,açı…> [aydinlik|gece|ay|ikisi]"""
import sys, os, math, json
D = '/tmp/claude-0/s/061202524305/scratchpad/'
outd, W_, H_, SP, evler, acilar = sys.argv[1], *map(int, sys.argv[2:5]), sys.argv[5].split(','), [float(a) for a in sys.argv[6].split(',')]
hal = sys.argv[7] if len(sys.argv) > 7 else 'ikisi'
sys.argv = ['x', 'x', str(W_), str(H_), str(SP), 'dusk']
src = open(D + 'scene.py').read()
exec(src.split("FLO=[];FLU=[]", 1)[0])                                   # malzemeler ve kutu çizici
plant = src[src.index("def load("):src.index("ol=load(")]; exec(plant)    # bitki yükleyici
M['parke'] = mat('parke', 'my:ceviz', 2.4, (.45, .31, .19), .35, bump=.25, mixc=.25, gain=2.3, hue=.8)
M['ic'] = mat('ic', None, 1, (.74, .66, .55), .8, bevel=0)
M['derz'] = mat('derz', None, 1, (.12, .10, .08), .9, bevel=0)
M['mavi'] = mat('mavi', None, 1, (.30, .55, .56), .3, bevel=0)
M['pirinc'] = mat('pirinc', None, 1, (.62, .42, .2), .28, bevel=.01, metal=1)
M['toprak'] = mat('toprak', 'dry_ground_rocks', 1.8, (.10, .075, .05), bump=1, mixc=.6, gain=.8)
def su():
    w = bpy.data.materials.new('su'); w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (.012, .07, .08, 1); b.inputs['Roughness'].default_value = .05; b.inputs['Emission Strength'].default_value = .17
    ge = n.new('ShaderNodeTexCoord'); q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = .9; l.new(ge.outputs['Object'], q.inputs['Vector']); ad = n.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; l.new(ge.outputs['Object'], ad.inputs[0]); l.new(q.outputs['Color'], ad.inputs[1])
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 2.6; l.new(ad.outputs[0], vo.inputs['Vector']); rp = n.new('ShaderNodeValToRGB'); l.new(vo.outputs[0], rp.inputs[0]); rp.color_ramp.elements[0].color = (.10, .36, .35, 1); rp.color_ramp.elements[1].color = (.045, .21, .22, 1); rp.color_ramp.elements[1].position = .22; l.new(rp.outputs[0], b.inputs['Emission Color'])
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.6; t.inputs['Detail'].default_value = 3; bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .2; bp.inputs['Distance'].default_value = .05
    l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal']); return w
M['su'] = su()
def gecele(v): M['su'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .75 if v else .17      # geceleri havuzun kendi ışığı yanar
T1, T2 = load('island_tree_01')[0], load('island_tree_02')[-1]; tone({m for q in (T1, T2) for m in q[0].materials}, .62, 1.45)
bush = [b for b in load('searsia_lucida') if b[1] > .25]; tone({m for q in bush for m in q[0].materials}, .72, 2.3)
lf = bpy.data.materials.new('yaprak'); lf.use_nodes = True; a_ = lf.node_tree.nodes.new('ShaderNodeAttribute'); a_.attribute_name = 'Col'; b_ = lf.node_tree.nodes['Principled BSDF']; lf.node_tree.links.new(a_.outputs[0], b_.inputs['Base Color']); b_.inputs['Roughness'].default_value = .7

Q = {}                                       # malzeme -> kutular
LAMBA = []; IC = 1
M['perde'] = mat('perde', None, 1, (.78, .73, .65), .95, bevel=0)
def k(m, x0, x1, y0, y1, z0, z1): Q.setdefault(m, []).append([x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, 1, 1, 1])
def duvar(ax, p, a0, a1, y0, y1, th, m, holes=(), cam=True):
    """ax 'x': duvar x boyunca, z = p'de; ax 'z': z boyunca, x = p'de. holes: (a, b, alt, üst[, 'k' kepenk | 'l' ahşap lamel])"""
    put_ = (lambda m, a, b, c, d, i=0, o=0: k(m, a, b, c, d, p + i, p + th - o)) if ax == 'x' else (lambda m, a, b, c, d, i=0, o=0: k(m, p + i, p + th - o, c, d, a, b))
    x = a0
    for h in sorted(holes):
        a, b, u, v = h[:4]
        if a > x: put_(m, x, a, y0, y1)
        if u > y0: put_(m, a, b, y0, u)
        if v < y1: put_(m, a, b, v, y1)
        x = b; t = th / 2
        if h[4:] == ('l',):
            q = a + .03
            while q < b - .1: put_('wood', q, q + .11, u, v, t - .05, t - .05); q += .2
            continue
        n = max(1, round((b - a) / 1.6)); s = (b - a) / n; f = .05
        for i in range(n):
            c, d = a + i * s, a + (i + 1) * s
            for e in ((c, c + f, u, v), (d - f, d, u, v), (c, d, u, u + f), (c, d, v - f, v)): put_('metal', *e, t - .04, t - .04)
            put_('glass', c + f, d - f, u + f, v - f, t - .006, t - .006)
        if v - u > 1.8:      # tül perde, camın iki yanında toplanmış
            for c0, c1 in ((a + .06, a + .06 + (b - a) * .16), (b - .06 - (b - a) * .16, b - .06)):
                q = c0; i = 0
                while q < c1:
                    e = t - .16 - (i % 2) * .05 if True else 0
                    (k('perde', q, q + .06, u + .03, v - .02, p - .10 - (i % 2) * .05, p - .06 - (i % 2) * .05) if ax == 'x' and IC > 0 else k('perde', q, q + .06, u + .03, v - .02, p + th + .06, p + th + .1) if ax == 'x' else None); q += .06; i += 1
        if h[4:] == ('k',):
            for c, d in ((a - (b - a) * .5, a), (b, b + (b - a) * .5)): disari = th; (k('wood', c + .02, d - .02, u, v, p + disari, p + disari + .05) if ax == 'x' else k('wood', p + disari, p + disari + .05, u, v, c + .02, d - .02))
    if x < a1: put_(m, x, a1, y0, y1)
def oda(x0, x1, z0, z1, y0, h, m, on=(), arka=(), sol=(), sag=(), lamba=1, par=.3, taban=True):
    t = .32; y1 = y0 + h
    duvar('x', z1 - t, x0, x1, y0, y1 + par, t, m, on); duvar('x', z0, x0, x1, y0, y1 + par, t, m, arka)
    duvar('z', x0, z0 + t, z1 - t, y0, y1 + par, t, m, sol); duvar('z', x1 - t, z0 + t, z1 - t, y0, y1 + par, t, m, sag)
    k('panel', x0 + t, x1 - t, y1 - .22, y1 - .03, z0 + t, z1 - t); k('tiles', x0 + t, x1 - t, y1 - .03, y1, z0 + t, z1 - t); k('ic', x0 + t, x1 - t, y1 - .26, y1 - .22, z0 + t, z1 - t)
    if taban: k('parke', x0 + t, x1 - t, y0, y0 + .06, z0 + t, z1 - t)
    e = .02
    n = max(1, round((x1 - x0) / 5))
    for i in range(n): LAMBA.append((x0 + (i + .5) * (x1 - x0) / n, y1 - .5, (z0 + z1) / 2, lamba * (x1 - x0) / n * (z1 - z0) / 25))
def esya(x, z, y, r=0):    # uzaktan oda hissi: kanepe, sehpa, lambader
    k('room2', x - 1.1, x + 1.1, y, y + .42, z - .45, z + .45); k('room2', x - 1.1, x + 1.1, y + .42, y + .8, z - .45, z - .2); k('wood', x - .5, x + .5, y + .3, y + .36, z + .9, z + 1.5); k('metal', x + 1.3, x + 1.33, y, y + 1.5, z, z + .03); k('abajur', x + 1.12, x + 1.51, y + 1.4, y + 1.75, z - .18, z + .21); k('metal', x - .75, x + .75, y + 1.25, y + 2.1, z - .95, z - .9); k('ic', x - .69, x + .69, y + 1.31, y + 2.04, z - .9, z - .89); k('halidoku', x - 1.7, x + 1.7, y, y + .02, z - .3, z + 2)
M['halidoku'] = mat('halidoku', 'my:hali', 1.6, (.5, .44, .36), .98, bump=.6, mixc=.3, hue=.5, gain=1.2)
M['abajur'] = mat('abajur', None, 1, (.9, .8, .6), .9, bevel=0); q_ = M['abajur'].node_tree.nodes['Principled BSDF']; q_.inputs['Emission Color'].default_value = (1, .68, .36, 1); q_.inputs['Emission Strength'].default_value = 5
M['room2'] = mat('room2', None, 1, (.62, .56, .47), .9, bevel=.05)
def pergola(x0, x1, z0, z1, h, y0=0, s=.42, posts=None):
    for x in posts or (x0 + .1, (x0 + x1) / 2, x1 - .1):
        k('wood', x - .09, x + .09, y0, y0 + h, z1 - .3, z1 - .12)
    for z in (z0 + .1, z1 - .21): k('wood', x0, x1, y0 + h, y0 + h + .2, z - .06, z + .06)
    x = x0 + .1
    while x < x1: k('wood', x, x + .07, y0 + h + .2, y0 + h + .34, z0 - .1, z1 + .15); x += s
def havuz(x0, x1, z0, z1, y=0): k('su', x0, x1, y - .02, y + .015, z0, z1); [k('stone', *q) for q in ((x0 - .3, x1 + .3, y - .02, y + .05, z0 - .3, z0), (x0 - .3, x1 + .3, y - .02, y + .05, z1, z1 + .3), (x0 - .3, x0, y - .02, y + .05, z0, z1), (x1, x1 + .3, y - .02, y + .05, z0, z1))]
def taban(x0, x1, z0, z1, y=0, d=1.0):
    k('tiles', x0, x1, y - .12, y, z0, z1); k('masonry', x0 + .12, x1 - .12, y - d, y - .12, z0 + .12, z1 - .12); k('pirinc', x0 + .05, x1 - .05, y - .17, y - .12, z0 + .05, z1 - .05)
OB = []
def agac(t, x, z, h, rz, y=0): o = put(t[0], x, z, y, h / t[1], rz); OB.append(o)
def cali(x0, x1, z0, z1, y=0, n=None, h=(.4, .8)):
    k('toprak', x0, x1, y, y + .1, z0, z1)
    for _ in range(n or int((x1 - x0) * (z1 - z0) * 7) + 8): b = R.choice(bush); OB.append(put(b[0], R.uniform(x0 + .1, x1 - .1), R.uniform(z0 + .1, z1 - .1), y + .05, R.uniform(*h) / b[1], tilt=.12))
def begonvil(P, n=2600, renk=((.36, .02, .08), (.48, .04, .13), (.25, .015, .05), (.07, .10, .03))):
    V, F, C = [], [], []
    for _ in range(n):
        x, y, z, r = R.choice(P); c = Vector((x + R.gauss(0, r), -z + R.gauss(0, r * .7), y + R.gauss(0, r * .55))); e = Euler((R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 6))).to_matrix(); s = R.uniform(.05, .1); o = len(V)
        V += [tuple(c + e @ Vector(q)) for q in ((-s, 0, 0), (0, -s * .7, 0), (s, 0, 0), (0, s * .7, 0))]; F.append((o, o + 1, o + 2, o + 3)); C += [(*R.choice(renk), 1)] * 4
    OB.append(mesh('begonvil', V, F, lf, colr=C))

def ev(dx=0, dz=0, tas=False):
    """sitedeki ev, house.json"""
    J = json.load(open(D + 'house.json'))
    for m, L in J['buildHouse']:
        m2 = 'masonry' if tas and m == 'panel' else 'odaic' if m == 'room' else m
        for b in L: Q.setdefault(m2, []).append([b[0] + dx, b[1], b[2] + dz, *b[3:]])
    k('tiles', -.24 + dx, 7.64 + dx, 6.25, 6.29, -4.64 + dz, 3.24 + dz)
    for x, y, z, w in ((-4.6, 2.4, -1, 1.5), (2.5, 2.4, -1.5, 1.1), (6, 2.4, 1.5, .7), (4, 5.4, -1, 1.4)): LAMBA.append((x + dx, y, z + dz, w))
    cali(3 + dx, 7 + dx, 5.1 + dz, 5.9 + dz); begonvil([(q + dx, 2.95, 5 + dz, .3) for q in (-.4, .4, 1.4, 2.4)] + [(-.35 + dx, y, 4.75 + dz, .16) for y in (1, 1.8, 2.5)], 1700)
M['odaic'] = M['room']
def koy():
    taban(-17, 9.4, -6.6, 9.4, .12); ev(); havuz(-15.6, -10.4, -5, 6.6, .14); agac(T1, 7.4, 7.6, 4.6, 1.2, .1); cali(-9.4, -3.4, 8.2, 9.1, .1); return 26.4
def tas():
    taban(-10.4, 13, -6.6, 11.2, .12); ev(tas=True); havuz(-7.6, 1.6, 7.6, 10.2, .14); agac(T2, 10.7, 3.4, 5, .4, .1); cali(4.6, 11.6, 9.6, 10.7, .1); return 24.4
def yamac():
    for i, (x, z, y) in enumerate(((-10.2, 8, 0), (10.2, 3, 1.5), (-1, -15, 3.6))):
        n = {m: len(L) for m, L in Q.items()}; nl, no = len(LAMBA), len(OB)
        ev(x, z); havuz(x - 6.8, x + 1, z + 7.6, z + 10, .14); taban(x - 9.6, x + 9.6, z - 6.4, z + 11.2, .12, 1.2 + y); agac((T1, T2, T1)[i], x + 6, z + 8.6, 4.4, i * 2., .1)
        for m, L in Q.items():
            for q in L[n.get(m, 0):]: q[1] += y
        LAMBA[nl:] = [(p, q + y, w, e) for p, q, w, e in LAMBA[nl:]]
        for o in OB[no:]: o.location.z += y
    return 41
def bag():
    taban(-9.6, 9.6, -5.4, 7.6)
    oda(-8, 2, -4, 1.4, 0, 3, 'masonry', on=((-6.8, -3.6, .06, 2.5), (-2.4, .8, .06, 2.5)), sol=((-2.6, -.2, .9, 2.3, 'k'),), arka=((-6, -4.6, .9, 2.2),), lamba=1.2); esya(-5, -2, .06)
    oda(2, 7.6, -3.2, 2.6, 0, 3.3, 'panel', on=((3.4, 6.2, .06, 2.6),), sag=((-1.6, .8, .9, 2.4, 'k'),), lamba=1.1); esya(4.8, -.8, .06)
    pergola(-8, 1.9, 1.4, 4.6, 2.6, posts=(-7.8, -4.6, -1.4, 1.7)); k('wood', -6, -2.6, .68, .75, 2.5, 3.6); [k('wood', a, a + .4, 0, .45, z, z + .4) for a in (-5.7, -4.8, -3.9, -3.1) for z in (2, 3.8)]
    havuz(2.8, 8.4, 4.6, 6.6); begonvil([(q, 2.95, 3 + R.uniform(-1, 1), .34) for q in (-7.4, -6.6, -5.8, -4.6, -3.6)] + [(-7.8, y, 4.3, .17) for y in (.7, 1.4, 2.1)]); agac(T1, -7.6, 6.2, 4.2, 2.2); cali(-5.4, 1.2, 6.2, 7.2); return 21
def avlu():
    taban(-9, 9, -8, 8.4)
    duvar('x', 6.6, -7.6, 7.6, 0, 2.5, .4, 'masonry', ((-1.3, 1.3, 0, 2.5, 'l'),))
    oda(-7.6, 7.6, -6.8, -2.6, 0, 3, 'panel', on=((-3.6, 3.6, .06, 2.6),), arka=((-6, -4, .9, 2.3), (4, 6, .9, 2.3)), sol=((-5.6, -3.8, .9, 2.3, 'k'),), lamba=1.3); esya(-1.6, -5, .06); esya(1.8, -5, .06)
    oda(-7.6, -3.6, -2.6, 6.6, 0, 3, 'panel', sag=((-1.4, 4.6, .06, 2.6),), sol=((-.6, .8, .9, 2.3, 'k'), (3.2, 4.6, .9, 2.3, 'k')), lamba=1.1)
    oda(3.6, 7.6, -2.6, 6.6, 0, 3, 'panel', sol=((-1.4, 4.6, .06, 2.6),), sag=((-.6, .8, .9, 2.3, 'k'), (3.2, 4.6, .9, 2.3, 'k')), lamba=1.1)
    oda(-7.6, -1.4, -6.8, -2.6, 3, 3, 'masonry', on=((-6.2, -2.8, 3.1, 5.4),), sag=((-5.6, -3.8, 3.8, 5.3),), sol=((-5.4, -4, 3.9, 5.2, 'k'),), lamba=1)
    havuz(-2.6, .2, .2, 5.4); agac(T1, 1.9, 1.8, 5.2, .7); cali(1.1, 3.1, .6, 3); begonvil([(3.75, 3.1, z, .26) for z in (4, 4.8, 5.6)] + [(7.4, y, 6.9, .2) for y in (1.2, 1.9, 2.6)], 1500); return 21
def teras():
    y1, y2 = 0, 2.6
    taban(-10, 10, 1.2, 9.4, y1, 1.0); k('masonry', -10, 10, -1, y2 - .12, -8.4, 1.2); k('tiles', -10, 10, y2 - .12, y2, -8.4, 1.25)
    oda(-8.6, 1.4, -.6, 5.2, y1, 2.9, 'masonry', on=((-7.6, -4.4, .06, 2.4), (-3.4, -.2, .06, 2.4)), sag=((2, 4, .06, 2.4),), lamba=1.3, par=.05); esya(-5.6, 2.2, .06)
    k('tiles', -8.6, 1.4, 2.95, 3.0, -.6, 5.2); havuz(-8, -.6, 2.6, 4.7, 3.02); [k('glass', -8.5, 1.3, 3, 3.95, 5.1, 5.12)]
    oda(-7, 7.6, -7.4, -1.6, y2, 3, 'panel', on=((-5.8, -1, y2 + .4, y2 + 2.6), (.6, 6.4, y2 + .06, y2 + 2.6)), sag=((-5.8, -3.4, y2 + .9, y2 + 2.4, 'k'),), sol=((-5.6, -3.6, y2 + .9, y2 + 2.4, 'k'),), lamba=1.3); esya(3.4, -4.6, y2 + .06)
    pergola(1.8, 7.8, -1.6, .9, 2.5, y2, posts=(2, 7.6)); [k('stone', 3 + i * .0, 5, -.0, y2 - i * .26, 1.2 + i * .34, 1.54 + i * .34) for i in range(10)]
    begonvil([(q, y2 + .1, 1.2, .28) for q in (6, 6.8, 7.6, 8.5)] + [(q, 1.7, 1.35, .3) for q in (6.4, 7.3, 8.3)]); agac(T2, 8, 6.6, 4.6, .4); cali(3, 9, 7.8, 9); agac(T1, -8.8, -.2, 3.4, 2, y2); return 23
def kemer(x0, x1, z, y0, y1, th, m, genis, ayak=.42, aks=1.75):
    """revak: kemerler soldan sağa genişler, logodaki gibi"""
    P = [(x0, y0)]; x = x0 + ayak
    for g_ in genis:
        r = g_ / 2; ys = y1 - .55 - r; P.append((x, y0)); P += [(x + r - r * math.cos(math.pi * i / 28), ys + r * math.sin(math.pi * i / 28)) for i in range(29)]; P.append((x + g_, y0)); x += g_ + ayak
    P += [(x, y0), (x, y1), (x0, y1)]
    n = len(P); V = [(a, -(z + th), b) for a, b in P] + [(a, -z, b) for a, b in P]; F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    U = [(V[v][0] + (V[v][1] if len(f) == 4 else 0), V[v][2]) for f in F for v in f]; o = mesh('kemer', V, F, M[m], U); OB.append(o); return x
def revak():
    taban(-9.6, 9.6, -6, 8)
    e = kemer(-8, 0, 2.2, 0, 3.5, .5, 'panel', (1.35, 2.0, 2.7, 3.5)); sag = e
    k('panel', -8, sag, 3.28, 3.5, -.6, 2.2); k('tiles', -8, sag, 3.5, 3.54, -.6, 2.7); k('panel', -8, -7.58, 0, 3.28, -.6, 2.2)
    oda(-8, sag, -5, -.6, 0, 3.28, 'panel', on=((-6.8, -4.6, .06, 2.6), (-3, 3 - .4, .06, 2.6)), sol=((-3.6, -2, .9, 2.3, 'k'),), arka=((-6, -4, .9, 2.2), (-1, 1, .9, 2.2)), lamba=1.4, par=0); esya(-.6, -3, .06)
    oda(-3.4, sag, -5, -.6, 3.28, 2.9, 'masonry', on=((-2.4, 1, 3.4, 5.6),), sag=((-3.6, -2, 4, 5.4),), sol=((-3.4, -2.2, 4, 5.4),), lamba=1)
    for q in (-6.2, -3.4, .4): LAMBA.append((q, 2.9, .9, .35))
    oda(sag, 8.4, -5, 1.4, 0, 3, 'masonry', on=((sag + 1, 7.4, .9, 2.4, ),), sag=((-3, -.8, .9, 2.4, 'k'),), lamba=1)
    havuz(-7, 2.6, 4.6, 6.8); agac(T1, 6.6, 4.8, 5, 2.6); cali(4.4, 8.8, 6.4, 7.4); begonvil([(sag - .1, y, 2.6, .2) for y in (.6, 1.3, 2, 2.8, 3.4)] + [(sag - .9, 3.5, 2.6, .26), (sag - 1.8, 3.6, 2.6, .22)], 1500); return 21

EV = dict(koy=koy, tas=tas, yamac=yamac, bag=bag, avlu=avlu, teras=teras, revak=revak)
def area(p, look, e, sx, sy, c, g):
    l = bpy.data.lights.new('i', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = sx, sy, e, c; o = bpy.data.objects.new('i', l); col.objects.link(o); o.location = p; o.rotation_euler = (Vector(look) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); g.append(o); return o
wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; BG = wd.node_tree.nodes['Background']; BG.inputs[0].default_value = (.62, .56, .52, 1)
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); col.objects.link(co); S.camera = co
S.render.engine = 'CYCLES'; S.cycles.samples = SP; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 8; S.cycles.caustics_reflective = S.cycles.caustics_refractive = False; S.cycles.sample_clamp_indirect = 4
S.render.film_transparent = True; S.render.use_persistent_data = True; S.render.resolution_x, S.render.resolution_y = W_, H_; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
if os.environ.get('CEK'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['CEK'])
import time
for ad in evler:
    if not (os.environ.get('KAT') or os.environ.get('CEPHE')) and all(os.path.exists(f'{outd}/{ad}-{h}{a:+04.0f}.png') for a in acilar for h in {'aydinlik': 'a', 'gece': 'g', 'ay': 'm'}.get(hal, 'ag')): continue
    Q.clear(); LAMBA.clear(); OB.clear(); pre = set(bpy.data.objects); R.seed(7); boy = EV[ad]()
    for m in ('panel', 'masonry'):      # köşelerde üst üste gelen iki duvarın üstü aynı düzlemde kalmasın
        for i, b in enumerate(Q.get(m, [])): b[4] -= (i % 11) * .003
    T = []
    for b in Q.pop('tiles', []):
        x, y, z, w, h, d = b[:6]; Q.setdefault('derz', []).append([x, y, z, w, max(.01, h - .03), d, 1, 1, 1]); zz = z; r_ = 0
        while zz < z + d - .01:
            q = min(.8, z + d - zz); xx = x - (r_ % 2) * .8
            while xx < x + w - .01:
                a_0, a_1 = max(xx, x), min(xx + 1.6, x + w)
                if a_1 - a_0 > .03: T.append([a_0 + .012, y + h - .03, zz + .012, a_1 - a_0 - .024, .03, q - .024, 1, 1, 1])
                xx += 1.6
            zz += .8; r_ += 1
    KES = [float(q) for q in os.environ['KAT'].split(',')] if os.environ.get('KAT') else []      # kat kat açılan ev: kesim yükseklikleri
    KATOB = {}
    def katla(ad_, L, m, w):
        for i in range(len(KES) + 1):
            lo, hi = ([-99] + KES)[i], (KES + [99])[i]; P = []
            for j, q in enumerate(L):
                if ad_ == 'qwood' and 2.6 < q[1] < 3.1:      # pergolanın kirişleri zemin katta kalır
                    if i == 0: P.append(q)
                    continue
                u, v = max(q[1], lo), min(q[1] + q[4], hi - (j % 11) * .003 * (q[1] + q[4] > hi))      # kesitte üst üste gelen duvarlar titremesin
                if v - u > .004: P.append([q[0], u, q[2], q[3], v - u, *q[5:]])
            if P: o = boxes(ad_ + str(i), P, m, w); OB.append(o); KATOB[o] = i
    CEPHE = os.environ.get('CEPHE')      # aynı ev başka sıva, taş ve ahşapla: <ev>-<duvar>-<ahşap>-<a|g>.png
    if CEPHE:
        Q['kepenk'] = [q for q in Q['wood'] if q[0] > -.05]; Q['wood'] = [q for q in Q['wood'] if q[0] <= -.05]; M['kepenk'] = M['wood']
    if KES:
        katla('qtiles', T, M['tiles'], True)
        for m, L in Q.items(): katla('q' + m, L, M[m], m == 'wood')
    else:
        OB.append(boxes('qtiles', T, M['tiles'], True))
        for m, L in Q.items(): OB.append(boxes('q' + m, L, M[m], m in ('wood', 'kepenk')))
    for x, y, z, w in LAMBA:
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = 1.4; l.energy = 95 * w; l.color = (1, .68, .38); o = bpy.data.objects.new('l', l); col.objects.link(o); o.location = (x, -z, y); OB.append(o); KATOB[o] = sum(y > q for q in KES)
    kok = bpy.data.objects.new('kok', None); col.objects.link(kok)
    X = [v for o in OB if o.type == 'MESH' and o.name.startswith('q') for v in ((o.matrix_basis @ Vector(b)) for b in o.bound_box)]; cx, cy = (min(v.x for v in X) + max(v.x for v in X)) / 2, (min(v.y for v in X) + max(v.y for v in X)) / 2
    for o in set(bpy.data.objects) - pre - {kok}: o.parent = kok; o.location.x -= cx; o.location.y -= cy
    s = 21 / boy; kok.scale = (s,) * 3
    A, G = [], []
    area((-26, -13, 17), (0, 0, 1), 8200, 4, 4, (1, .80, .58), A); area((4, 3, 30), (0, 0, 0), 1500, 9, 9, (1, .88, .74), A); area((24, 16, 13), (0, 0, 2), 4200, 5, 14, (1, .72, .48), A); area((12, -30, 8), (0, 0, 2), 700, 14, 10, (.9, .86, .88), A)
    area((20, 24, 16), (0, 0, 2), 2600, 5, 16, (.9, .82, .78), G); area((-24, 14, 10), (0, 0, 2), 1500, 4, 14, (1, .72, .5), G)
    AY = []      # ay ışığı: soğuk, tek yönden, gölgesi keskin; evin kendi ışığı sıcak kalır
    area((-17, 21, 30), (0, 0, 1), 9500, 3, 3, (.50, .66, 1), AY); area((-26, -20, 15), (0, 0, 1), 2300, 8, 8, (.42, .56, 1), AY); area((22, -16, 10), (0, 0, 2), 520, 12, 10, (.40, .52, .95), AY)
    c.angle = math.radians(16.6); el = math.radians(float(os.environ.get('EGIM', 17))); d = 96; co.location = (0, -d * math.cos(el), 1.3 + d * math.sin(el)); co.rotation_euler = (math.pi / 2 - el, 0, 0)
    for a in acilar:
        kok.rotation_euler = (0, 0, math.radians(a))
        if CEPHE:
            DUV = dict(beyaz=M['panel'], toprak=mat('tsiva', 'my:siva', 1.9, (.50, .315, .19), .88, bump=.3, mixc=.72, gain=1.05, hue=1), tas=M['masonry'])
            AHS = dict(ceviz=(M['wood'],) * 2, mese=(mat('mese', 'my:mese', 1.5, (.56, .40, .25), .55, bump=.5, mixc=.25, gain=1.25, hue=.8),) * 2, mavi=(mat('kmavi', None, 1, (.022, .085, .17), .5), M['wood']))
            def giydir(ad_, m_): [o.data.materials.__setitem__(0, m_) for o in OB if o.name.split('.')[0] == ad_]
            for h, ac, ka, bg, ex in (('a', A, G + AY, .06, .38), ('m', AY, A + G, .02, .5)):
                gecele(h == 'm')
                for o in ac: o.hide_render = False
                for o in ka: o.hide_render = True
                BG.inputs[1].default_value = bg; S.view_settings.exposure = ex
                for dv, m1 in DUV.items():
                    for ah, (m2, m3) in AHS.items():
                        f = f'{outd}/{ad}-{dv}-{ah}-{h}.png'
                        if os.path.exists(f): continue
                        giydir('qpanel', m1); giydir('qkepenk', m2); giydir('qwood', m3)
                        t0 = time.time(); S.render.filepath = f; bpy.ops.render.render(write_still=True); print('CEPHE', dv, ah, h, round(time.time() - t0, 1), flush=True)
            continue
        if KES:
            ay = hal == 'ay'; gecele(ay)
            for o in A + G + AY: o.hide_render = o not in (AY if ay else A)
            BG.inputs[1].default_value, S.view_settings.exposure = (.02, .5) if ay else (.06, .38); BG.inputs[0].default_value = (.35, .48, .9, 1) if ay else (.62, .56, .52, 1)
            for i in range(len(KES) + 1):
                f = f'{outd}/{ad}-{'m' if hal == 'ay' else 'k'}{i}{a:+04.0f}.png'
                if os.path.exists(f): continue
                for o in OB: o.hide_render = KATOB.get(o, 0) != i
                t0 = time.time(); S.render.filepath = f; bpy.ops.render.render(write_still=True); print('KAT', ad, i, a, round(time.time() - t0, 1), flush=True)
            continue
        for h, ac, ka, bg, ex in (('a', A, G + AY, .06, .38), ('g', G, A + AY, .012, .15), ('m', AY, A + G, .02, .5)):
            f = f'{outd}/{ad}-{h}{a:+04.0f}.png'
            if os.path.exists(f) or hal not in ('ikisi', {'a': 'aydinlik', 'g': 'gece', 'm': 'ay'}[h]): continue
            gecele(h == 'm')
            for o in ac: o.hide_render = False
            for o in ka: o.hide_render = True
            BG.inputs[1].default_value = bg; S.view_settings.exposure = ex; t0 = time.time(); S.render.filepath = f; bpy.ops.render.render(write_still=True); print('KARE', ad, h, a, round(time.time() - t0, 1), flush=True)
    for o in set(bpy.data.objects) - pre: bpy.data.objects.remove(o)
