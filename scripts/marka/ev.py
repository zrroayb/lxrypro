"""Yalnız maketi olan dört evin gerçek görüntüleri: aynı ölçüler (maket.py), gerçek yüzeyler, eşya, bahçe ve koy.
SAHNE='{"ev":"bag","shots":[...]}' VENV python ev.py <çıktı> <en> <boy> <örnek>
Çekim: name, eye/look [x, z, y] evin kendi ölçüsünde (önü +z), fov, h (saat; 1 = gece), ay (ay ışığı), evek, res. Var olan kare atlanır."""
import sys, os, json, math, time
D = '/tmp/claude-0/s/061202524305/scratchpad/'
outd, W_, H_, SP = sys.argv[1], *map(int, sys.argv[2:5]); SA = json.loads(os.environ['SAHNE']); EVAD = SA['ev']
HIZ = SA.get('hizli')                       # kadraj denemesi: uzak bitkiler seyrek
sys.argv = ['x', 'x', str(W_), str(H_), str(SP), 'dusk']
src = open(D + 'scene.py').read(); gsrc = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'film-gun.py')).read()
def ara(a, b, s=src): i = s.index(a); return s[i:s.index(b, i)]
exec(src[:src.index("FLO=[];FLU=[]")])
VA = {}; LAMPS = []; HZ = []; FUR = []
# ---- evin arsadaki yeri: merkez (dünya x, z), önünün baktığı yön (kuzeyden saat yönünde), yer düzlüğü, ağaçsız bakış alanı (evin ölçüsünde)
YER = dict(bag=(-3, 1.5, -52, (-9.6, 9.6, -5.4, 7.6), (-22, 24, -7, 24)), avlu=(-1, .5, 214, (-9, 9, -8, 8.4), (-16, 20, -14, 26)),
           revak=(-3, 1.5, -56, (-9.6, 9.6, -6, 8), (-22, 24, -7, 24)), teras=(-1, -1.5, -24, (-10, 10, -8.4, 9.4), (-22, 26, -9, 26)))[EVAD]
CX, CZ, YON, AYAK, ACIK = YER; TH = math.radians(180 - YON); cT, sT = math.cos(TH), math.sin(TH)
def yerel(x, z):
    dx, dy = x - CX, -(z - CZ); return dx * cT + dy * sT, dx * sT - dy * cT        # -> evin x, z'si
def ic_(x, z, p, b=0): u, v = yerel(x, z); return (u > p[0] - b) & (u < p[1] + b) & (v > p[2] - b) & (v < p[3] + b)
def ss_(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def EKYER(x, z):
    if EVAD != 'teras': return 0
    u, v = yerel(x, z); yan = ss_(9.6, 13, np.abs(u)); return 2.75 * ss_(1.0 + 5 * yan, -.2 - 4 * yan, v) * ss_(48, 22, np.hypot(u, v))
BOY = {}
def boyu(me):
    if me.name not in BOY: c = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', c); BOY[me.name] = float(c.reshape(-1, 3)[:, 2].max())
    return BOY[me.name]
code = ara("def reach(x,z):", "# pool: mosaic shell")
code = code.replace("def noise(", "slope0=slope\ndef slope(x,z):return slope0(x,z)+EKYER(x,z)\ndef noise(", 1).replace("np.arange(-20,12,.2)", "np.arange(-22,20,.2)").replace("np.arange(-15,8,.2)", "np.arange(-18,18,.2)")
code = code.replace("lambda x,z:(x>-17.6)&(x<-9.8)&(z>-12.9)&(z<4.2)", "lambda x,z:ic_(x,z,AYAK,-.35)"); exec(code)
code = '\n'.join(q for q in ara("# pool: mosaic shell", "# ---- the view").split('\n') if not q.startswith(("boxes('shell'", "mesh('water'"))); exec(code); SUM = w
code = ara("# ---- the view", "# beds: grey-green")
code = code.replace("def tone(", "put0=put\ndef put(me,x,z,y,s,rz=None,tilt=0):\n    o=put0(me,x,z,y,s,rz,tilt)\n    if ic_(x,z,AYAK,.35) or (boyu(me)*s>.42 and ic_(x,z,ACIK)):o.hide_render=True\n    return o\ndef tone(", 1)
code = code.replace("out_=lambda x,z:not(-21<x<16 and -13.2<z<10.8)", "out_=lambda x,z:not ic_(x,z,AYAK,.6)").replace("(R.uniform(-21,15),R.uniform(-13,18)", "(R.uniform(-26,22),R.uniform(-17,24)").replace("if -21<x<16 and -13.2<z<20:", "if 1:").replace("x=R.uniform(-24,17);z=R.uniform(-13,21)", "x=R.uniform(-28,24);z=R.uniform(-16,24)").replace("range(5200)", "range(9000)")
if HIZ: code = code.replace("range(30000)", "range(9000)").replace("range(2600)", "range(900)").replace("range(9000):\n    cx,cz,q_", "range(3500):\n    cx,cz,q_")
exec(code); put = put0
exec(ara("# ---- furniture and everyday things", "f0=.18")); exec(ara("def bracts(", "vine=[]")); exec(ara("def curtain(", "curtain(-7.45")); exec(ara("def lamp(", "if cam=='dusk'"))
exec(ara("def smooth(a,b,t):", "b2=body", gsrc))
M['duvar'] = mat('duvar', 'my:duvar', 6.5, (.5, .45, .38), .9, bump=1.2, mixc=.05, hue=.95, gain=1.9)
M['parke'] = mat('parke', 'my:ceviz', 2.4, (.36, .265, .18), .4, bump=.25, mixc=.45, gain=1.8, hue=.6)
M['mese'] = mat('mese', 'my:mese', 1.7, (.31, .25, .165), .5, bump=.7, mixc=.5, gain=.85, hue=.35)
M['fayans'] = mat('fayans', 'my:zemin', 1.6, (.58, .53, .46), .2, bump=.1, mixc=.5, hue=.55, gain=.85)
M['siva'] = mat('siva', 'my:siva', 1.9, (.82, .805, .775), .9, bump=.12, mixc=.93, gain=1.2, hue=.3)
M['derz'] = mat('derz', None, 1, (.13, .115, .095), .95, bevel=0); M['siyah'] = mat('siyah', None, 1, (.02, .018, .016), .6, bevel=0)
M['dolap'] = mat('dolap', 'my:mese', 1.7, (.46, .34, .22), .5, bump=.3, mixc=.3, gain=1.1, hue=.7)
M['cakil'] = mat('cakil', 'dry_ground_rocks', .9, (.50, .46, .39), bump=1, mixc=.45, gain=1.7, bevel=0)
M['wood'] = mat('wood', 'my:ceviz', 1.5, (.23, .15, .09), .55, bump=.5, mixc=.3, gain=1.25, hue=.72)
AHSAP = 'mese' if EVAD in ('avlu', 'teras') else 'wood'; ZEMIN = {'avlu': 'fayans', 'teras': 'mese'}.get(EVAD, 'parke')
ONCE = set(bpy.data.objects)
R.seed(11); Q = {}; HAV = []; PERDE = []
def k(m, x0, x1, y0, y1, z0, z1): m = AHSAP if m == 'wood' else m; Q.setdefault(m, []).append([x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, 1, 1, 1])
def duvar(ax, p, a0, a1, y0, y1, th, m, holes=(), dis=0, ic=0):
    """ax 'x': x boyunca, z = p; 'z': z boyunca, x = p. dis: dışarının yönü (+1/-1). ic: iç sıvanın bittiği yükseklik.
    delik: (a, b, alt, üst, ek…); ek 'k' kepenk, 'l' lamel, 'b' boş geçit, 'a0' 0. kanat açık, 't' perdesiz"""
    P = (lambda m, a, b, c, d, u, v: k(m, a, b, c, d, u, v)) if ax == 'x' else (lambda m, a, b, c, d, u, v: k(m, u, v, c, d, a, b))
    sv = (p + th, p + th + .015) if dis < 0 else (p - .015, p); x = a0
    def par(a, b, u, v):
        P(m, a, b, u, v, p, p + th)
        if ic and dis and u < ic: P('siva', a + .3 * (a == a0 and ax == 'x'), b - .3 * (b == a1 and ax == 'x'), max(u, y0), min(v, ic), *sv)
    for h in sorted(holes, key=lambda q: q[:2]):
        a, b, u, v = h[:4]; e_ = h[4:]
        if a > x: par(x, a, y0, y1)
        if u > y0: par(a, b, y0, u)
        if v < y1: par(a, b, v, y1)
        x = b; t = p + th / 2
        if 'l' in e_:
            q = a + .03
            while q < b - .1: P('wood', q, q + .11, u, v, t - .05, t + .05); q += .2
            continue
        if 'b' in e_: continue
        if m == 'masonry' and dis: s_ = (p + th - .02, p + th + .03) if dis > 0 else (p - .03, p + .02); P('stone', a - .22, b + .22, v, v + .2, *s_)
        if dis and u - y0 > .3: s_ = (t, p + th + .06) if dis > 0 else (p - .06, t); P('stone', a - .06, b + .06, u - .05, u + .004, *s_)      # denizlik
        n = max(1, round((b - a) / 1.6)); s = (b - a) / n; f = .045; ac = next((int(q[1:]) for q in e_ if q[0] == 'a' and len(q) > 1), None)
        for c0, c1, c2, c3 in ((a, b, v - .05, v), (a, a + .04, u, v), (b - .04, b, u, v), (a, b, u - .012, u + .012)): P('metal', c0, c1, c2, c3, t - .09, t + .09)
        for i in range(n):
            c, d = a + i * s, a + (i + 1) * s; o = (i % 2) * .06 - .03; vis = 1
            if i == ac: q = s * .94 * (1 if i + 1 < n else -1); c += q; d += q; o = .03 if ((i + 1 if i + 1 < n else i - 1) % 2) == 0 else -.03
            for g in ((c, c + f, u, v), (d - f, d, u, v), (c, d, u, u + f), (c, d, v - f - .03, v - .03)): P('metal', *g, t + o - .025, t + o + .025)
            P('glass', c + f, d - f, u + f, v - f, t + o - .005, t + o + .005)
        if v - u > 1.8 and dis and 't' not in e_: PERDE.append((ax, p + (th + .13 if dis < 0 else -.13), a - .1, b + .1, u, v + .12))
        if 'k' in e_ and dis:      # panjur: çerçeve ve eğik görünen ince kanatlar
            w_ = (b - a) / 2; z0 = p + th + .015 if dis > 0 else p - .06
            for c, d in ((a - w_ + .02, a - .02), (b + .02, b + w_ - .02)):
                for g in ((c, c + .07, u, v), (d - .07, d, u, v), (c, d, u, u + .08), (c, d, v - .08, v)): P('wood', *g, z0, z0 + .045)
                q = u + .11
                while q < v - .12: P('wood', c + .07, d - .07, q, q + .045, z0 + .008, z0 + .034); q += .07
    if x < a1: par(x, a1, y0, y1)
def oda(x0, x1, z0, z1, y0, h, m, on=(), arka=(), sol=(), sag=(), lamba=1, par=.3, taban=True, zem=None):
    t = .32; y1 = y0 + h; i_ = y1 - .26
    duvar('x', z1 - t, x0, x1, y0, y1 + par, t, m, on, 1, i_); duvar('x', z0, x0, x1, y0, y1 + par, t, m, arka, -1, i_)
    duvar('z', x0, z0 + t, z1 - t, y0, y1 + par, t, m, sol, -1, i_); duvar('z', x1 - t, z0 + t, z1 - t, y0, y1 + par, t, m, sag, 1, i_)
    k('panel', x0 + t, x1 - t, y1 - .22, y1 - .03, z0 + t, z1 - t); k('tiles', x0 + t, x1 - t, y1 - .03, y1, z0 + t, z1 - t); k('siva', x0 + t, x1 - t, y1 - .26, y1 - .22, z0 + t, z1 - t)
    if par > .15:      # duvar üstü taşı
        for q in ((x0 - .03, x1 + .03, z1 - t - .02, z1 + .03), (x0 - .03, x1 + .03, z0 - .03, z0 + t + .02), (x0 - .03, x0 + t + .02, z0 + t, z1 - t), (x1 - t - .02, x1 + .03, z0 + t, z1 - t)): k('stone' if m == 'masonry' else 'panel', *q[:2], y1 + par, y1 + par + .045, *q[2:])
    k(zem or ZEMIN, x0 + t, x1 - t, y0, y0 + .06, z0 + t, z1 - t)
    n = max(1, round((x1 - x0) / 3.2)); r = max(1, round((z1 - z0) / 3.6))
    for i in range(n):
        for j in range(r): lamp(x0 + (i + .5) * (x1 - x0) / n, z0 + (j + .5) * (z1 - z0) / r, y1 - .3, 30 * lamba, .3, (1, .66, .38)).visible_camera = False
def bolme(ax, p, a, b, y0, y1, *kapi):
    q = a; P = (lambda a, b, c, d: k('siva', a, b, c, d, p - .07, p + .07)) if ax == 'x' else (lambda a, b, c, d: k('siva', p - .07, p + .07, c, d, a, b))
    for u, v in sorted(kapi):
        if u > q: P(q, u, y0, y1)
        P(u, v, y0 + 2.25, y1); q = v
    if b > q: P(q, b, y0, y1)
def pergola(x0, x1, z0, z1, h, y0=0, s=.38, posts=None):
    for x in posts or (x0 + .1, (x0 + x1) / 2, x1 - .1): k('wood', x - .08, x + .08, y0, y0 + h, z1 - .3, z1 - .14); k('metal', x - .09, x + .09, y0, y0 + .05, z1 - .31, z1 - .13)
    for z in (z0 + .1, z1 - .22): k('wood', x0, x1, y0 + h, y0 + h + .2, z - .06, z + .06)
    x = x0 + .06
    while x < x1: k('wood', x, x + .07, y0 + h + .2, y0 + h + .33, z0 - .02, z1 + .2); x += s
def havuz(x0, x1, z0, z1, y=0, d=1.45, su=.07):
    HAV.append((x0, x1, z0, z1, y)); e = .34
    for q in ((x0 - e, x1 + e, z0 - e, z0 + .03), (x0 - e, x1 + e, z1 - .03, z1 + e), (x0 - e, x0 + .03, z0 + .03, z1 - .03), (x1 - .03, x1 + e, z0 + .03, z1 - .03)): k('stone', *q[:2], y - .05, y + .012, *q[2:])
    boxes('shell', [[x0, y - d, z0, x1 - x0, .05, z1 - z0, 1, 1, 1], [x0 - .02, y - d, z0, .03, d - .05, z1 - z0, 1, 1, 1], [x1 - .01, y - d, z0, .03, d - .05, z1 - z0, 1, 1, 1], [x0, y - d, z1 - .01, x1 - x0, d - .05, .03, 1, 1, 1], [x0, y - d, z0 - .02, x1 - x0, d - .05, .03, 1, 1, 1]], pm)
    mesh('water', [(x0, -z1, y - su), (x1, -z1, y - su), (x1, -z0, y - su), (x0, -z0, y - su)], [(0, 1, 2, 3)], SUM)
    n = max(2, round((x1 - x0) / 2.4))
    for i in range(n): o = lamp(x0 + (i + .5) * (x1 - x0) / n, z0 + .06, y - min(.55, d * .6), 26 * min(1, d), .25, (.45, .9, 1)); o.rotation_euler = (math.radians(-80), 0, 0); o.visible_camera = o.visible_glossy = o.visible_transmission = False
def taban(x0, x1, z0, z1, y=0, d=1.0): k('tiles', x0, x1, y - .12, y, z0, z1); k('duvar', x0 + .06, x1 - .06, y - d, y - .12, z0 + .06, z1 - .06)
# ---- eşya
KAT = {}
def al(a, *q):
    if a not in KAT: KAT[a] = abo(a, *q) if a[0] == 'B' and a[1] == '0' else asset(a)
    return KAT[a]
def kanepe(x, z, y, rz=0, s=1.1): place(al('B07HZ5PF5S', 2048, 1.25, .93), x, z, y, s, rz)
def koltuk(x, z, y, rz=0): place(al('B082QDSXMN'), x, z, y, 1, rz)
def hali(x, z, y, s=1.12, rz=0): place(al('B07HSF58DN', 2048, .7, 1.05), x, z, y, s, rz)
def sehpa(x, z, y): place(al('B075ZDWPHC'), x, z, y, 1); bxs('kiremit', [(x - .15, x + .12, y + .45, y + .48, z - .1, z + .1)]); bxs('beyaz', [(x - .12, x + .09, y + .48, y + .505, z - .08, z + .08)])
def lambader(x, z, y): place(al('B0824FB7WR', 1024), x, z, y, 1.05, .5); lamp(x, z, y + 1.45, 9, .12, (1, .66, .36), 'POINT')
def saksi(x, z, y=0, h=1.6):
    pc = al('planter_pot_clay'); place(pc, x, z, y, .6 / max(1e-3, float(np.ptp(np.array([p.co[2] for m, _ in pc for p in m.vertices])))), R.uniform(0, 6)); o = bpy.data.objects.new('i', ol[-1][0]); col.objects.link(o); o.location = (x, -z, y + .32); o.scale = (h / ol[-1][1],) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6))
def ic_bitki(x, z, y, s=1.1): place(al('potted_plant_02'), x, z, y, s)
def yemek(x0, x1, z0, z1, y, n, uc=False):
    h = y + .73; bxs(AHSAP, [(x0, x1, h, h + .05, z0, z1)] + [(a, a + .09, y, h, b, b + .09) for a in (x0 + .15, x1 - .24) for b in (z0 + .1, z1 - .19)]); ch = [q for q in al('outdoor_table_chair_set_01') if 'chair' in q[1].lower()][:1]
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n
        for z, a in ((z0 - .3, math.pi), (z1 + .3, 0)): place(ch, x, z, y, 1, a + R.uniform(-.08, .08))
        for z in (z0 + .24, z1 - .24): cyl('beyaz', x, z, h + .05, h + .065, .135); cyl('mermer', x + .2, z, h + .05, h + .15, .03, .035)
    place(al('antique_ceramic_vase_01'), (x0 + x1) / 2, (z0 + z1) / 2, h + .05, .8)
def sezlong(x, z, y=0, rz=0):
    """başı +x tarafında; rz ile döner"""
    b = set(bpy.data.objects); bxs(AHSAP, [(-.95, .95, .16, .23, -.38, .38)] + [(a, a + .07, 0, .16, e, e + .07) for a in (-.85, .75) for e in (-.36, .29)]); pil('beyaz', -.27, 0, .23, 1.32, .14, .72, 9, 4); o = pil('beyaz', .63, 0, .32, .68, .14, .72, 9, 4); o.rotation_euler = (0, -.5, 0); o.location.z = .46; pil('keten', -.65, 0, .36, .2, .12, .5, 3, 2.4)
    for o in set(bpy.data.objects) - b: o.matrix_basis = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_basis
def semsiye(x, z, y=0): cyl('wood', x, z, y, y + 2.65, .03); cyl('metal', x, z, y, y + .07, .3); cyl('beyaz', x, z, y + 2.15, y + 2.7, 1.5, .03, 8); cyl('beyaz', x, z, y + 2.0, y + 2.15, 1.5, 1.5, 8)
def tezgah(x0, x1, z, y, yon=1, ust=True):
    """duvar boyunca mutfak; z duvar yüzü, yon = kapakların baktığı yön"""
    f = lambda a, b: (min(z + yon * a, z + yon * b), max(z + yon * a, z + yon * b)); bxs('siyah', [(x0, x1, y, y + .09, *f(0, .54))]); n = max(1, round((x1 - x0) / .62)); s = (x1 - x0) / n
    bxs('dolap', [(x0 + i * s + .004, x0 + (i + 1) * s - .004, y + .09, y + .87, *f(0, .6)) for i in range(n)], True); bxs('mermer', [(x0 - .01, x1 + .01, y + .87, y + .91, *f(0, .64)), (x0, x1, y + .91, y + 1.5, *f(0, .02))]); bxs('siyah', [(x0 + s * 1.1, x0 + s * 2.1, y + .91, y + .916, *f(.1, .54))])
    if ust: bxs('dolap', [(x0, x1, y + 1.55, y + 1.59, *f(0, .28))]); [cyl(m, x0 + u * (x1 - x0), z + yon * .14, y + 1.59, y + 1.59 + h, r, r * .8) for m, u, h, r in (('beyaz', .1, .16, .07), ('kiremit', .2, .22, .06), ('mermer', .32, .1, .11), ('beyaz', .7, .24, .055), ('keten', .8, .13, .08))]
def ada(x0, x1, z0, z1, y, tabure=2, yon=1):
    bxs('dolap', [(x0 + .1, x1 - .1, y, y + .87, z0 + (.05 if yon > 0 else .25), z1 - (.25 if yon > 0 else .05))]); bxs('mermer', [(x0, x1, y + .87, y + .92, z0, z1)])
    for i in range(tabure): place(al('B07QFRRLG1', 1024), x0 + (i + .5) * (x1 - x0) / tabure, (z1 + .3) if yon > 0 else (z0 - .3), y, .92, math.pi if yon > 0 else 0)
    place(al('ceramic_vase_03'), x0 + .4, (z0 + z1) / 2, y + .92, .8)
def sarkit(x, z, y, h): cyl('pirinc', x, z, h, h + .2, .14, .05); cyl('metal', x, z, h + .2, y, .006); lamp(x, z, h - .03, 10, .1, (1, .66, .36))
def yatak(x, z, y, rz=0, bas='keten'):
    """başucu duvarı -z yönünde; rz ile döner"""
    b = set(bpy.data.objects); w_, l_ = 1.75, 2.05; bxs(AHSAP, [(-w_ / 2 - .06, w_ / 2 + .06, .1, .28, -l_ / 2, l_ / 2 + .06), (-w_ / 2 - .5, w_ / 2 + .5, .1, 1.05, -l_ / 2 - .1, -l_ / 2 - .02)]); pil('beyaz', 0, .02, .28, w_, .26, l_, 9, 4); pil(bas, 0, .45, .49, w_ + .06, .09, 1.15, 9, 4)
    for a in (-.43, .43): pil('beyaz', a, -.68, .5, .7, .2, .46, 5, 2.3, rx=.45)
    pil('zeytin' if bas == 'keten' else 'kiremit', 0, -.5, .52, .6, .34, .15, 5, 2.2, rx=-.4)
    for a in (-1.18, 1.18): bxs(AHSAP, [(a - .22, a + .22, .18, .46, -l_ / 2, -l_ / 2 + .4)]); cyl('pirinc', a, -.85, .46, .74, .02); cyl('beyaz', a, -.85, .7, .94, .15, .11)
    for o in set(bpy.data.objects) - b: o.matrix_basis = Matrix.Translation((x, -z, y)) @ Matrix.Rotation(rz, 4, 'Z') @ o.matrix_basis
    c_, s_ = math.cos(rz), math.sin(rz)
    for a in (-1.18, 1.18): u, v = a, .85; lamp(x + u * c_ - v * s_, z - (u * s_ + v * c_), y + .82, 6, .1, (1, .66, .36), 'POINT')
def tablo(ax, p, a, y, w, h, m='keten', m2='kiremit'):
    """duvara asılı resim: düz renkli iki parça"""
    P = (lambda m, a, b, c, d, u, v: bxs(m, [(a, b, c, d, u, v)])) if ax == 'x' else (lambda m, a, b, c, d, u, v: bxs(m, [(u, v, c, d, a, b)]))
    s = 1 if w > 0 else -1; w = abs(w); P(AHSAP, a - w / 2, a + w / 2, y - h / 2, y + h / 2, *sorted((p, p + s * .03))); P(m, a - w / 2 + .03, a + w / 2 - .03, y - h / 2 + .03, y + h / 2 - .03, *sorted((p + s * .02, p + s * .033))); P(m2, a - w * .28, a + w * .22, y - h * .3, y + h * .12, *sorted((p + s * .03, p + s * .036)))
BED = [b for b in bush if b[1] > .25 and not any(q in b[2] for q in ('burch', 'rooibos'))]
def tarh(x0, x1, z0, z1, y=0, sik=6, h=(.4, .8)):
    k('stone', x0, x1, y, y + .22, z0, z0 + .12); k('stone', x0, x1, y, y + .22, z1 - .12, z1); k('stone', x0, x0 + .12, y, y + .22, z0 + .12, z1 - .12); k('stone', x1 - .12, x1, y, y + .22, z0 + .12, z1 - .12); k('dug', x0 + .12, x1 - .12, y, y + .17, z0 + .12, z1 - .12)
    for _ in range(int((x1 - x0) * (z1 - z0) * sik) + 5): b = R.choice(BED); put(b[0], R.uniform(x0 + .25, x1 - .25), R.uniform(z0 + .25, z1 - .25), y + .15, R.uniform(*h) / b[1], tilt=.12)
def agac(t, x, z, h, rz, y=0): put(t[0], x, z, y, h / t[1], rz); o = lamp(x + .5, z + .7, y + .25, 34, .12); o.rotation_euler = (math.pi * .93, 0, 0); o.visible_camera = False
def dalga(vine, n=9000, renk=(.62, .035, .20), yap=11000): bracts(n, vine, renk, .036, 'bloom') if n else None; bracts(yap, vine, (.07, .115, .035), .055, 'vleaf')
def yol(x, z0, z1, w=1.1, y=None):
    z = z0; i = 0
    while z < z1: a = R.uniform(-.05, .05); k('stone', x - w / 2 + a, x + w / 2 + a, -.5, -.27 if y is None else y, z, z + .52); z += .72
def feneri(x, z, y=0): place(al('wooden_lantern_01'), x, z, y, 1); lamp(x, z, y + .2, 5, .06, (1, .62, .3), 'POINT')
def kemer(x0, x1, z, y0, y1, th, m, genis, ayak=.42):
    P = [(x0, y0)]; x = x0 + ayak
    for g_ in genis:
        r = g_ / 2; ys = y1 - .55 - r; P.append((x, y0)); P += [(x + r - r * math.cos(math.pi * i / 48), ys + r * math.sin(math.pi * i / 48)) for i in range(49)]; P.append((x + g_, y0)); x += g_ + ayak
    P += [(x, y0), (x, y1), (x0, y1)]; n = len(P); V = [(a, -(z + th), b) for a, b in P] + [(a, -z, b) for a, b in P]; F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    U = [(V[v][0] + (V[v][1] if len(f) == 4 else 0), V[v][2]) for f in F for v in f]; mesh('kemer', V, F, M[m], U); return x
def damlik(x, z, y, n=1): k('stone', x - .07, x + .07, y, y + .09, z, z + .28 * n)

# ---- evler (ölçüler maket.py ile aynı)
def bag():
    taban(-9.6, 9.6, -5.4, 7.6)
    oda(-8, 2, -4, 1.4, 0, 3, 'masonry', on=((-6.8, -3.6, .06, 2.5, 'a1'), (-2.4, .8, .06, 2.5)), sol=((-2.6, -.2, .9, 2.3, 'k'),), arka=((-6, -4.6, .9, 2.2),)); oda(2, 7.6, -3.2, 2.6, 0, 3.3, 'panel', on=((3.4, 6.2, .06, 2.6),), sag=((-1.6, .8, .9, 2.4, 'k'),), lamba=.9)
    bolme('x', -1.05, 2.32, 7.28, .06, 3.04, (2.55, 3.4)); bolme('z', 4.25, -2.88, -1.05, .06, 3.04, (-2.1, -1.3))
    pergola(-8, 1.9, 1.4, 4.6, 2.6, posts=(-7.8, -4.6, -1.4, 1.7)); havuz(2.8, 8.4, 4.6, 6.6)
    f = .06; hali(-5.5, -1.4, f, 1.05); kanepe(-5.6, -2.95, f, 0, 1.0); kanepe(-7.15, -1.2, f, math.pi / 2, .9); sehpa(-5.4, -1.35, f); koltuk(-3.9, -.5, f, -2.3); lambader(-7.2, -3.2, f)
    tezgah(-3.4, 1.3, -3.66, f); ada(-2.4, .4, -2, -1.2, f, 3); [sarkit(x, -1.6, 2.74, 1.85) for x in (-1.9, -1, -.1)]; ic_bitki(1.2, .4, f, 1.2); tablo('z', 1.665, -.4, 1.6, -1.1, 1.3)
    yatak(5.75, .3, f, -math.pi / 2); hali(4.6, .4, f, .7); ic_bitki(2.8, 1.8, f, .9)
    yemek(-6.1, -3.3, 2.45, 3.45, 0, 4); [sarkit(x, 2.95, 2.8, 1.95) for x in (-5.4, -4)]; [lamp(x, 2.4, 2.72, 11, .1, (1, .66, .36)) for x in (-6.6, -2.6, .2)]; koltuk(-1.1, 2.6, 0, .5); koltuk(.7, 2.7, 0, -.6); saksi(-.2, 2.2, 0, 1.1)
    sezlong(4.3, 3.65); sezlong(6.8, 3.65); saksi(2.5, 3.1); saksi(8.6, 3.3, 0, 1.9); saksi(-8.7, 1.9, 0, 1.8); feneri(2.1, 3.3); feneri(-7.9, 5); tarh(-6.4, .1, 6.2, 7.2); yol(-2.2, 7.8, 13)
    vine = [(R.uniform(-8, 2), 2.96 + R.uniform(0, .2), 1.6 + R.random() * 3.1, .3, .14, .3) for _ in range(170)] + [(-7.8 + R.uniform(-.1, .1), y, 4.4, .13, .2, .13) for y in np.arange(.3, 2.9, .1)] + [(1.7, y, 4.4, .12, .2, .12) for y in np.arange(.3, 2.9, .12)]
    dalga(vine, 0, yap=30000); dalga([(-8.02, y, 1 - y * .2 + R.uniform(-.3, .3), .12, .25, .3) for y in np.arange(.2, 3, .1)], 5000, yap=5000); dalga([(7.45 + R.uniform(-.12, .12), y, 2.68, .14 + .03 * y, .2, .1) for y in np.arange(.15, 2.7, .08)] + [(7.5 - R.random() ** 1.6 * 1.6, 2.75 + R.uniform(-.12, .2), 2.68, .24, .18, .1) for _ in range(26)], 9000, yap=10000)
    # bağ sıraları, evin solunda ve arkasında
    for i in range(9):
        zl = -12 + i * 2.3
        for q in np.arange(-34, -11.6, .75):
            wx, wz = dunya(q, zl); y = float(slope(np.array(wx), np.array(wz))); BAGLAR.append((q, zl, y))
def avlu():
    taban(-9, 9, -8, 8.4); duvar('x', 6.6, -7.6, 7.6, 0, 2.5, .4, 'masonry', ((-1.3, 0, 0, 2.5, 'l'), (0, 1.3, 0, 2.5, 'b'))); [k('wood', q, q + .11, .04, 2.5, 6.64, 6.72) for q in np.arange(-1.18, -.05, .2)]; k('metal', -1.3, 1.3, 2.44, 2.5, 6.62, 6.9); k('stone', -7.65, -1.3, 2.5, 2.56, 6.56, 7.04); k('stone', 1.3, 7.65, 2.5, 2.56, 6.56, 7.04)
    oda(-7.6, 7.6, -6.8, -2.6, 0, 3, 'panel', on=((-3.6, 3.6, .06, 2.6, 'a2'),), arka=((-6, -4, .9, 2.3), (4, 6, .9, 2.3)), sol=((-5.6, -3.8, .9, 2.3, 'k'),))
    oda(-7.6, -3.6, -2.6, 6.6, 0, 3, 'panel', sag=((-1.4, 4.6, .06, 2.6),), sol=((-.6, .8, .9, 2.3, 'k'), (3.2, 4.6, .9, 2.3, 'k')), lamba=.8); oda(3.6, 7.6, -2.6, 6.6, 0, 3, 'panel', sol=((-1.4, 4.6, .06, 2.6),), sag=((-.6, .8, .9, 2.3, 'k'), (3.2, 4.6, .9, 2.3, 'k')), lamba=.8)
    oda(-7.6, -1.4, -6.8, -2.6, 3, 3, 'masonry', on=((-6.2, -2.8, 3.1, 5.4),), sag=((-5.6, -3.8, 3.8, 5.3),), sol=((-5.4, -4, 3.9, 5.2, 'k'),))
    for s in (-1, 1): bolme('z', 5.1 * s, -2.28, 1.65, .06, 2.74, (-.2, .62)); bolme('x', 1.65, *sorted((3.92 * s, 7.28 * s)), .06, 2.74, tuple(sorted((4.08 * s, 4.92 * s))))
    havuz(-2.6, .2, .2, 5.4); agac(T1, 1.95, 2.0, 5.2, .7); tarh(1.05, 3.0, .9, 3.1, h=(.25, .5))
    f = .06; hali(5.0, -4.6, f, 1.05); kanepe(4.7, -5.9, f, 0, 1.05); kanepe(6.75, -4.3, f, -math.pi / 2, .95); sehpa(4.7, -4.5, f); lambader(6.7, -6.1, f); koltuk(2.9, -3.7, f, 2.2)
    yemek(-1.5, .9, -5.4, -4.4, f, 3); [sarkit(x, -4.9, 2.74, 1.75) for x in (-.9, .3)]; tablo('x', -6.46, -.3, 1.65, 1.5, 1.1); bxs('dolap', [(-7.24, -6.6, f, f + .87, -5.9, -3.2)]); bxs('mermer', [(-7.26, -6.58, f + .87, f + .91, -5.92, -3.18)]); ada(-5.5, -3.9, -4.75, -3.9, f, 2); ic_bitki(-2.7, -6.0, f, 1.3)
    yatak(-6.25, 3.8, f, math.pi / 2); yatak(6.25, 3.8, f, -math.pi / 2, 'kiremit'); bxs(AHSAP, [(-6.8, -5.4, 3.78, 3.82, -4.6, -3.9)]); koltuk(-3.4, -3.8, 3.06, -.5); ic_bitki(-2.2, -5.9, 3.06, 1.2)
    koltuk(-1.9, -1.5, 0, .4); koltuk(.2, -1.5, 0, -.4); saksi(3.0, 5.8, 0, 1.7); feneri(1.3, 5.9); feneri(-3.0, -.3); tarh(7.95, 8.85, -6, 6, sik=7); saksi(-2.7, 7.7, 0, 1.5); saksi(2.9, 7.7, 0, 1.5); yol(0, 8.6, 15)
    for i in range(3): k('stone', -1.4, 1.4, -.5, -.12 - i * .12, 8.4 + i * .3, 8.72 + i * .3)
    dalga([(3.7 + R.uniform(-.1, .3), 3.25 - R.random() ** 2 * 1.3, z, .2, .2, .25) for z in np.arange(3.4, 6.5, .12)] + [(7.0 + R.uniform(-.4, .3), y, 7.05, .3, .25, .12) for y in np.arange(.2, 2.9, .08)] + [(R.uniform(4.2, 7.4), 2.55 + R.uniform(-.1, .25), 6.85, .3, .2, .25) for _ in range(26)], 15000, yap=17000)
def revak():
    taban(-9.6, 9.6, -6, 8); s = kemer(-8, 0, 2.2, 0, 3.5, .5, 'panel', (1.35, 2.0, 2.7, 3.5))
    k('panel', -8, s, 3.28, 3.5, -.6, 2.2); k('tiles', -8, s, 3.5, 3.54, -.6, 2.7); k('panel', -8, -7.58, 0, 3.28, -.6, 2.2); k('panel', -8.03, s, 3.5, 3.8, 2.45, 2.72); k('panel', -8.03, -7.76, 3.5, 3.8, -.6, 2.45)
    [k('wood', x, x + .12, 3.1, 3.28, -.6, 2.2) for x in np.arange(-7.3, s - .2, .62)]
    oda(-8, s, -5, -.6, 0, 3.28, 'panel', on=((-6.8, -4.6, .06, 2.6), (-3, 2.6, .06, 2.6, 'a2')), sol=((-3.6, -2, .9, 2.3, 'k'),), arka=((-6, -4, .9, 2.2), (-1, 1, .9, 2.2)), par=0)
    oda(-3.4, s, -5, -.6, 3.28, 2.9, 'masonry', on=((-2.4, 1, 3.4, 5.6),), sag=((-3.6, -2, 4, 5.4),), sol=((-3.4, -2.2, 4, 5.4),)); oda(s, 8.4, -5, 1.4, 0, 3, 'masonry', on=((s + 1, 7.4, .9, 2.4),), sag=((-3, -.8, .9, 2.4, 'k'),), lamba=.8)
    bolme('x', -2.7, s + .32, 8.08, .06, 2.74, (4.1, 4.95)); bolme('z', 5.27, -4.68, -2.7, .06, 2.74, (-4.3, -3.5))
    havuz(-7, 2.6, 4.6, 6.8); agac(T1, 6.6, 4.8, 5, 2.6); tarh(4.6, 8.8, 5.6, 7.2)
    f = .06; hali(-.1, -2.5, f); kanepe(-.1, -4.0, f, 0, 1.12); sehpa(-.1, -2.4, f); koltuk(1.9, -2.0, f, -1.2); koltuk(-2.2, -2.1, f, 1.1); lambader(-2.0, -4.2, f); tablo('x', -4.66, -2.0, 1.7, 1.3, 1.0); tezgah(-7.6, -3.7, -4.66, f, 1, False); yemek(-6.6, -4.4, -2.9, -2.0, f, 3); [sarkit(x, -2.45, 3.0, 1.8) for x in (-6.1, -4.9)]; ic_bitki(-3.4, -1.4, f, 1.1)
    yatak(6.85, -.7, f, -math.pi / 2); yatak(1.6, -2.8, 3.34, -math.pi / 2, 'kiremit'); ic_bitki(-2.4, -4.2, 3.34, 1.2)
    kanepe(-5.4, .35, 0, 0, .95); sehpa(-5.4, 1.45, 0); koltuk(-1.7, .4, 0, .3); koltuk(.2, .4, 0, -.3); saksi(3.1, -.1, 0, 1.5); [lamp(x, 1.0, 3.05, 13, .1) for x in (-6.4, -4.4, -2, 1.2)]
    sezlong(-5.6, 3.7); sezlong(-3.0, 3.7); saksi(-8.7, 3.2, 0, 1.8); saksi(4.4, 2.1, 0, 1.5); feneri(-1.0, 3.2); feneri(-7.6, 3.6); yol(3.6, 8.2, 14)
    dalga([(s - .15 + R.uniform(-.15, .2), y, 2.8, .16 + .03 * y, .22, .14) for y in np.arange(.2, 3.7, .07)] + [(s - 2.6 * R.random() ** 1.5, 3.7 + R.uniform(-.25, .2), 2.78, .28, .2, .16) for _ in range(40)], 14000, yap=16000)
def teras():
    y2 = 2.6; taban(-10, 10, 1.2, 9.4, 0, 1.0); k('masonry', -10, 10, -1, y2 - .12, -8.4, 1.2); k('tiles', -10, 10, y2 - .12, y2, -8.4, 1.25)
    oda(-8.6, 1.4, .88, 5.2, 0, 2.9, 'masonry', on=((-7.6, -4.4, .06, 2.4), (-3.4, -.2, .06, 2.4, 'a1')), sag=((2, 4, .06, 2.4),), par=.05); k('tiles', -8.6, 1.4, 2.95, 3.0, -.6, 5.2); k('masonry', -8.6, 1.4, 2.5, 2.95, -.6, .9)
    bolme('z', -3.93, 1.2, 4.88, .06, 2.64, (3, 3.85)); bolme('x', 2.8, -3.86, -1.63, .06, 2.64); bolme('z', -1.7, 1.2, 2.87, .06, 2.64, (1.35, 2.15))
    x0, x1, z0, z1, u = -8, -.6, 2.6, 4.7, 3.36      # çatıdaki havuz, oturulan taş kenarıyla
    for q in ((x0 - .34, x1 + .34, z0 - .34, z0), (x0 - .34, x1 + .34, z1, z1 + .34), (x0 - .34, x0, z0, z1), (x1, x1 + .34, z0, z1)): k('panel', *q[:2], 3.0, u - .05, *q[2:])
    havuz(x0, x1, z0, z1, u, .62, .06); [k('glass', a, b, 3.0, 4.0, 5.12, 5.135) for a, b in ((-8.55, -5.3), (-5.26, -2), (-1.96, 1.34))]; k('metal', -8.6, 1.4, 2.98, 3.03, 5.1, 5.155); k('glass', 1.33, 1.345, 3, 4, 2.0, 5.1); k('metal', 1.31, 1.365, 2.98, 3.03, 2.0, 5.12); k('stone', -.2, 1.35, 2.6, 2.8, -1.2, -.6); 
    oda(-7, 7.6, -7.4, -1.6, y2, 3, 'panel', on=((-5.8, -1, y2 + .4, y2 + 2.6), (.6, 6.4, y2 + .06, y2 + 2.6, 'a1')), sag=((-5.8, -3.4, y2 + .9, y2 + 2.4, 'k'),), sol=((-5.6, -3.6, y2 + .9, y2 + 2.4, 'k'),))
    pergola(1.8, 7.8, -1.6, .9, 2.5, y2, posts=(2, 7.6)); [k('stone', 3, 5, -.5 if i else y2 - .3, y2 - i * .26, 1.2 + i * .34, 1.54 + i * .34) for i in range(10)]
    for a in (2.97, 5.03):      # merdiven korkuluğu
        for i in range(0, 10, 3): k('metal', a - .015, a + .015, max(0, y2 - i * .26), y2 - i * .26 + .92, 1.35 + i * .34, 1.38 + i * .34)
        P_ = [(a + i, -(1.3 + 3.2 * j), 3.56 - 2.447 * j + e) for j in (0, 1) for e in (0, .04) for i in (-.025, .025)]; mesh('kupeste', P_, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], M['metal'], [(0, 0)] * 24)
    for a, b in ((1.46, 2.9), (5.1, 7.5), (7.54, 9.94)): k('glass', a, b, y2, y2 + 1, 1.12, 1.135); k('metal', a, b, y2 - .02, y2 + .03, 1.1, 1.155)
    f = y2 + .06; bolme('z', -.3, -7.08, -1.92, f, y2 + 2.74, (-3.2, -2.2)); hali(3.4, -4.3, f); kanepe(3.3, -6.3, f, 0, 1.12); sehpa(3.4, -4.6, f); koltuk(5.4, -4.0, f, -1.3); lambader(1.2, -6.4, f); tablo('x', -7.06, 3.3, y2 + 1.8, 1.5, 1.0); ic_bitki(6.6, -6.4, f, 1.3); yatak(-3.6, -5.6, f); hali(-3.6, -4.3, f, .8)
    yatak(-6.9, 3.0, .06, math.pi / 2, 'kiremit'); kanepe(-.3, 1.85, .06, 0, .9); sehpa(-.2, 3.1, .06)
    yemek(3.4, 6.2, -.85, .05, y2, 4); koltuk(-6.6, .6, 3.0, .3); koltuk(-4.6, .6, 3.0, -.3); sezlong(-2.4, 1.45, 3.0); semsiye(-5.6, 1.3, 3.0); saksi(8.6, -.2, y2, 1.8)
    sezlong(-6.4, 6.7); sezlong(-3.8, 6.7); semsiye(-5.1, 6.2); saksi(1.9, 5.6, 0, 1.6); saksi(-9.1, 5.7, 0, 1.7); agac(T2, 8.7, 4.9, 3.7, .4); tarh(3, 9.4, 7.9, 9.1); tarh(5.6, 9.6, 1.4, 2.6); feneri(1.9, 6.6); feneri(5.3, 5.2); feneri(-9.2, 8.6); saksi(-9.2, .2, y2, 2.0)
    dalga([(R.uniform(5.4, 9.8), 2.65 - R.random() ** 1.7 * 1.9, 1.36 + R.uniform(0, .15), .3, .28, .14) for _ in range(120)], 15000, yap=17000)
def dunya(u, v): return CX + u * cT + v * sT, CZ - (u * sT - v * cT)
BAGLAR = []; HTH = {}; globals()[EVAD]()
# kutular
def delin(b):
    """havuzların geldiği yeri kutudan çıkarır"""
    L = [b[:6]]
    for x0, x1, z0, z1, y in HAV:
        N = []
        for x, yy, z, w, h, d in L:
            X, Z = x + w, z + d
            if yy + h < y - 1.4 or yy > y + .1 or X <= x0 or x >= x1 or Z <= z0 or z >= z1: N.append([x, yy, z, w, h, d]); continue
            if x < x0: N.append([x, yy, z, x0 - x, h, d])
            if X > x1: N.append([x1, yy, z, X - x1, h, d])
            a, c_ = max(x, x0), min(X, x1)
            if z < z0: N.append([a, yy, z, c_ - a, h, z0 - z])
            if Z > z1: N.append([a, yy, z1, c_ - a, h, Z - z1])
        L = N
    return [[*q, 1, 1, 1] for q in L]
T = []
for b in [q for b in Q.pop('tiles') for q in delin(b)]:
    x, y, z, w, h, d = b[:6]; Q.setdefault('derz', []).append([x, y, z, w, max(.01, h - .03), d, 1, 1, 1]); r_ = math.floor(z / .6); zz = r_ * .6
    while zz < z + d - .01:
        z_, Z_ = max(zz, z), min(zz + .6, z + d); xx = math.floor(x / 1.2) * 1.2 - (r_ % 2) * .6
        while xx < x + w - .01:
            a, e = max(xx, x), min(xx + 1.2, x + w)
            if e - a > .02 and Z_ - z_ > .02: T.append([a + .004, y + h - .035, z_ + .004, e - a - .008, .035 + R.uniform(-.0012, .0012), Z_ - z_ - .008, 1, 1, 1])
            xx += 1.2
        zz += .6; r_ += 1
boxes('tiles', T, M['tiles'], True); Q['duvar'] = [q for b in Q['duvar'] for q in delin(b)]
for m in ('panel', 'masonry'):
    for i, b in enumerate(Q.get(m, [])): b[4] -= (i % 11) * .0017
for m, L in Q.items(): boxes('q' + m, L, M[m], m in ('wood', 'mese', 'stone', 'dolap'))
for ax, p, a, b, u, v in PERDE:
    s = min(.75, (b - a) * .17)
    for c0, c1 in ((a, a + s), (b - s, b)): curtain(*((c0, p, c1, p) if ax == 'x' else (p, c0, p, c1)), u + .01, v)
kok = bpy.data.objects.new('kok', None); col.objects.link(kok); kok.location = (CX, -CZ, 0); kok.rotation_euler = (0, 0, TH)
for o in set(bpy.data.objects) - ONCE - {kok}:
    if not o.parent: o.parent = kok
ONCE = None
# evin çevresindeki bahçe: kümeler hâlinde lavanta ve kuru ot, taş aralarında; yol ağzı açık kalır
YOLU = dict(bag=-2.2, avlu=0, revak=3.6, teras=None)[EVAD]; kume = []; R.seed(5)
while len(kume) < 110:
    u = R.uniform(AYAK[0] - 4, AYAK[1] + 5); v = R.uniform(AYAK[2] - 2, AYAK[3] + 8)
    if not (AYAK[0] - .7 < u < AYAK[1] + .7 and AYAK[2] - .7 < v < AYAK[3] + .7) and not (YOLU is not None and abs(u - YOLU) < 1.5 and v > 0): kume.append((u, v, R.uniform(.35, 1.0), R.random()))
for i in range(5200):
    u0, v0, r, q = R.choice(kume); u, v = u0 + R.gauss(0, r), v0 + R.gauss(0, r)
    if (AYAK[0] - .3 < u < AYAK[1] + .3 and AYAK[2] - .3 < v < AYAK[3] + .3) or (YOLU is not None and abs(u - YOLU) < .8 and v > 0): continue
    x, z = dunya(u, v); y = float(slope(np.array(x), np.array(z))) - .03
    if i % 3: b = R.choice(BED); put(b[0], x, z, y, R.uniform(.22, .5) * (1.25 if q > .6 else .9) / b[1], tilt=.12)
    else: b = R.choice(grass); put(b[0], x, z, y, R.uniform(.8, 1.7), tilt=.15)
for u, v, y in BAGLAR:
    x, z = dunya(u, v); b = R.choice(big); o = put(b[0], x, z, y - .02, 1.15 / b[1]); o.scale = (.9 / b[1], .9 / b[1], 1.25 / b[1])
# ---- gök, ışık, göz
S_ = S; wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; n = wd.node_tree.nodes; l = wd.node_tree.links
FILL = bpy.data.lights.new('fill', 'AREA'); SKY = []; AYI = []; exec(ara("def gun(h):", "S.render.engine", gsrc))
c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); col.objects.link(co); S.camera = co; c.sensor_fit = 'HORIZONTAL'; c.clip_end = 20000; c.clip_start = .05
exec(ara("S.render.engine='CYCLES'", "os.makedirs", gsrc.replace('samples=spp', 'samples=SP').replace('if spp<', 'if SP<').replace('else .04 if SP<30', 'else .04 if SP<30').replace('=W;', '=W_;').replace('=Hh;', '=H_;')))
os.makedirs(outd, exist_ok=True)
for sh in SA['shots']:
    f = f"{outd}/{sh['name']}.jpg"
    if os.path.exists(f): continue
    VA.clear(); VA.update({q: v for q, v in SA.items() if q != 'shots'}); VA.update(sh)
    ex, ez = dunya(*sh['eye'][:2]); lx, lz = dunya(*sh['look'][:2]); ey, ly = sh['eye'][2], sh['look'][2]; dx, dz = lx - ex, lz - ez; pit = math.degrees(math.atan2(ly - ey, math.hypot(dx, dz))); sp = 9 * math.tanh(pit / 9)
    c.angle = math.radians(sh.get('fov', 50)); c.shift_y = math.tan(math.radians(sp)) / (2 * math.tan(c.angle / 2)); co.location = (ex, -ez, ey); PANO.location = co.location; co.rotation_euler = (math.pi / 2 + math.radians(pit - sp), 0, math.atan2(-dx, -dz)); gun(sh.get('h', .84))
    S.render.resolution_x, S.render.resolution_y = sh.get('res', (W_, H_)); t0 = time.time(); S.render.filepath = f; bpy.ops.render.render(write_still=True); print('KARE', sh['name'], round(time.time() - t0, 1), flush=True)
