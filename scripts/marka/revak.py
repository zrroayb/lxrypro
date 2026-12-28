"""Ana sayfada vitrinden sonra gelen revak: logodaki dört kemer gerçek bir duvar olur, kamera en geniş kemerin altından geçer.
VENV python revak.py <çıktı klasörü> gun|aksam|gece en boy örnek ilk son adım [KARE]
Kemerlerin arası boş (saydam) çizilir; arkadaki manzarayı sayfa koyar (components/Gate.tsx). Dik ekran için en < boy verin.
Kemer genişlikleri site.config.ts (logo.arches) ile aynı orandadır; 1 birim = 6 cm."""
import bpy, sys, math, os, mathutils
out, VAKIT, W, H, spp, ILK, SON, ADIM = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:9]); KARE = int(sys.argv[9]) if len(sys.argv) > 9 else 41
U, PIER, HI, T = .06, 6 * .06, 55 * .06, .62
AR = []; x = 0
for w in (9, 14, 21, 31): AR.append((x, w * U)); x += w * U + PIER
SPAN = x - PIER; DOOR = AR[-1][0] + AR[-1][1] / 2
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def mat(n, r): M = bpy.data.materials.new(n); M.use_nodes = True; b = M.node_tree.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = r; return M, M.node_tree, b
def siva(ad, a, c, r=.9, bump=.5):   # elle çekilmiş sıva: iki ölçekte bulut, ince mala izi
    M, nt, b = mat(ad, r); n = nt.nodes; tc = n.new("ShaderNodeTexCoord")
    def noise(s, d, st):
        m = n.new("ShaderNodeMapping"); m.inputs["Scale"].default_value = st; nt.links.new(tc.outputs["Object"], m.inputs[0]); t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = s; t.inputs["Detail"].default_value = d; nt.links.new(m.outputs[0], t.inputs["Vector"]); return t
    big, fine = noise(1.0, 6, (1, 1, 1.3)), noise(4.2, 11, (1, 1, 1.5)); ra = n.new("ShaderNodeValToRGB"); e = ra.color_ramp.elements; e[0].position, e[1].position = .3, .72; e[0].color, e[1].color = (*a, 1), (*c, 1)
    nt.links.new(big.outputs["Fac"], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs["Base Color"]); mx = n.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.inputs[1].default_value = .4; nt.links.new(fine.outputs["Fac"], mx.inputs[0]); nt.links.new(big.outputs["Fac"], mx.inputs[2])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .025; nt.links.new(mx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"]); return M
DUVAR = siva("duvar", (.52, .465, .385), (.66, .60, .51)); KAPI = siva("kapi", (.24, .018, .008), (.33, .030, .013), .8)
ZEMIN, nt, b = mat("zemin", .42); n = nt.nodes; tc = n.new("ShaderNodeTexCoord"); br = n.new("ShaderNodeTexBrick"); br.offset = .5; br.inputs["Scale"].default_value = 1
for k, v in (("Color1", (.50, .45, .375, 1)), ("Color2", (.44, .395, .33, 1)), ("Mortar", (.25, .22, .18, 1)), ("Mortar Size", .004), ("Brick Width", 1.2), ("Row Height", .8)): br.inputs[k].default_value = v
no = n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 3; no.inputs["Detail"].default_value = 9; mi = n.new("ShaderNodeMix"); mi.data_type = "RGBA"; mi.blend_type = "OVERLAY"; mi.inputs[0].default_value = .35
nt.links.new(tc.outputs["Object"], br.inputs["Vector"]); nt.links.new(tc.outputs["Object"], no.inputs["Vector"]); nt.links.new(br.outputs["Color"], mi.inputs[6]); nt.links.new(no.outputs["Color"], mi.inputs[7]); nt.links.new(mi.outputs[2], b.inputs["Base Color"])
ra = n.new("ShaderNodeMapRange"); ra.inputs[3].default_value, ra.inputs[4].default_value = .3, .6; nt.links.new(no.outputs["Fac"], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs["Roughness"])
# duvar: üstten kemerli delikli tek yüz, kalınlık verilmiş; kapının iç yüzü vurgu renginde
N = 48; L0, L1, TOP = -14, SPAN + 14, 9
def egri(x0, w): r = w / 2; return [(x0 + r - r * math.cos(math.pi * k / N), HI - r + r * math.sin(math.pi * k / N)) for k in range(N + 1)]
V, F, M = [], [], []
def yuz(P, m): i = len(V); V.extend(P); F.append(tuple(range(i, i + len(P)))); M.append(m)
for y in (0, T):
    xs = L0
    for x0, w in AR:
        c = egri(x0, w); yuz([(xs, y, 0), (x0, y, 0), (x0, y, TOP), (xs, y, TOP)], 0)
        for a, d in zip(c, c[1:]): yuz([(a[0], y, a[1]), (d[0], y, d[1]), (d[0], y, TOP), (a[0], y, TOP)], 0)
        xs = x0 + w
    yuz([(xs, y, 0), (L1, y, 0), (L1, y, TOP), (xs, y, TOP)], 0)
for i, (x0, w) in enumerate(AR):
    c = [(x0, 0)] + egri(x0, w) + [(x0 + w, 0)]
    for a, d in zip(c, c[1:]): yuz([(a[0], 0, a[1]), (a[0], T, a[1]), (d[0], T, d[1]), (d[0], 0, d[1])], int(i == 3))
me = bpy.data.meshes.new("duvar"); me.from_pydata(V, [], F); me.materials.append(DUVAR); me.materials.append(KAPI); me.polygons.foreach_set("material_index", M); o = bpy.data.objects.new("duvar", me); S.collection.objects.link(o)
me = bpy.data.meshes.new("zemin"); me.from_pydata([(L0, -14, 0), (L1, -14, 0), (L1, T, 0), (L0, T, 0)], [], [(0, 1, 2, 3)]); me.materials.append(ZEMIN); S.collection.objects.link(bpy.data.objects.new("zemin", me))
# ışık dışarıdan gelir, kemerler zemine düşer
IS = {"gun": (38, 26, 3.6, (1, .9, .76), .9, (1, .96, .9), .46, .5, 165, (1, .95, .87)), "aksam": (17, 24, 3.4, (1, .63, .36), 1.1, (1, .74, .6), .1, .35, 24, (1, .76, .6)), "gece": (34, 26, 1.0, (.55, .7, 1), 1.4, (.42, .52, .78), .03, .55, 7, (.62, .74, 1))}[VAKIT]
el, az, g, gc, ang, sc, sky, ev, yan, yc = IS
l = bpy.data.lights.new("gunes", "SUN"); l.energy, l.color, l.angle = g, gc, math.radians(ang); o = bpy.data.objects.new("gunes", l); S.collection.objects.link(o); o.rotation_euler = (math.radians(-(90 - el)), 0, math.radians(az))
wd = bpy.data.worlds.new("w"); S.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value, bg.inputs[1].default_value = (*sc, 1), sky
if VAKIT != "gun":   # duvarın dibinden yukarı yıkayan sıcak ışık
    for a, c in zip(AR, AR[1:]):
        l = bpy.data.lights.new("lamba", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = .24, .05, 5 if VAKIT == "gece" else 3, (1, .68, .38); o = bpy.data.objects.new("lamba", l); S.collection.objects.link(o); o.location = ((a[0] + a[1] + c[0]) / 2, -.16, .03); o.rotation_euler = (math.radians(180 - 8), 0, 0); o.visible_camera = False
# içeride soldan yalayan yumuşak ışık: sıvanın dokusu görünür, duvar düz kalmaz
l = bpy.data.lights.new("yan", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = 1.2, 5, yan, yc; o = bpy.data.objects.new("yan", l); S.collection.objects.link(o); o.location = (-4.6, -1.5, 3.4)
o.rotation_euler = mathutils.Vector((9, 1.9, -1.4)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = o.visible_glossy = False
c = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", c); S.collection.objects.link(co); S.camera = co; c.sensor_fit = "HORIZONTAL"; c.clip_start = .01
dik = W < H; th = .42 if dik else math.tan(math.radians(30)); c.sensor_width = 36; c.lens = 18 / th
D0 = 3.48 / .92 / (2 * th) if dik else SPAN / .62 / (2 * th); X0 = DOOR - 1.05 if dik else SPAN / 2; UF = .6 if dik else .615   # ufkun ekrandaki yeri
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 6; S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y = W, H; S.render.film_transparent = True; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = ev
os.makedirs(out, exist_ok=True)
for k in range(ILK, SON, ADIM):
    f = f"{out}/{VAKIT}{k:02d}.png"
    if os.path.exists(f): continue
    q = k / (KARE - 1); a = 1.2; d = (D0 + a) * math.exp(-math.log((D0 + a) / (.8 + a)) * q) - a; r = max(0, (d - .8) / (D0 - .8))
    co.location = (DOOR + (X0 - DOOR) * r ** 1.7, -d, 1.6); co.rotation_euler = (math.pi / 2, 0, 0); c.shift_y = (UF - .5) * r * H / W
    S.render.filepath = f; bpy.ops.render.render(write_still=True); print("REVAK", f, flush=True)
