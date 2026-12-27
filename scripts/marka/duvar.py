"""Ana sayfadaki uzun duvar: gerçek fotoğraflar, filmdeki çerçevelerle, tablo ışığı altında.
VENV python duvar.py <foto klasörü> <çıktı.png> <yükseklik px> <örnek> [gun|gece]; duvar ölçüleri components/Home.tsx ve globals.css ile aynı (metre)"""
import bpy, sys, math
GUN = sys.argv[5:] == ['gun']            # gündüz açık sıva ve güneş, gece tablo lambaları ve ay; ikisinde de duvara kemerlerin gölgesi düşer
src, out, H, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
L, VH, FLOOR = 13.4, 2.9, .17            # uzunluk, görünen yükseklik, zeminin görünen payı
PICS = [("merdiven", 3.35, 1.2, 1.6), ("ceviz", 5.45, 1.35, .96), ("begonvil", 7.45, 1.0, 1.25), ("yol", 9.4, 1.2, 1.6), ("koy", 11.6, 1.2, 1.5)]
CY = 1.5
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
def mat(n, c, r=.6, m=0):
    M = bpy.data.materials.new(n); M.use_nodes = True; b = M.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = r; b.inputs["Metallic"].default_value = m
    return M, M.node_tree, b
def box(x, y, z, w, d, h, M):   # x sağa, y izleyiciden duvara, z yukarı
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (w, d, h); o.data.materials.append(M); return o
def cyl(x, y, z, r, h, M, rot):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=40, location=(x, y, z), rotation=rot); o = bpy.context.object; o.data.materials.append(M); bpy.ops.object.shade_smooth(); return o
W, nt, b = mat("siva", (.66, .585, .5), .92)
n = nt.nodes; tc = n.new("ShaderNodeTexCoord")
def noise(scale, detail, stretch=(1, 1, 1)):
    mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; nt.links.new(tc.outputs["Object"], mp.inputs[0])
    t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; nt.links.new(mp.outputs[0], t.inputs["Vector"]); return t
big, fine = noise(1.1, 6, (1, 1, 1.3)), noise(5, 9, (1, 1, 1.25))
ramp = n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = .3; ramp.color_ramp.elements[1].position = .72
ramp.color_ramp.elements[0].color = (.60, .545, .46, 1) if GUN else (.36, .31, .255, 1); ramp.color_ramp.elements[1].color = (.70, .645, .56, 1) if GUN else (.45, .395, .33, 1)
nt.links.new(big.outputs["Fac"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
mx = n.new("ShaderNodeMath"); mx.operation = "MULTIPLY_ADD"; mx.inputs[1].default_value = .35
nt.links.new(fine.outputs["Fac"], mx.inputs[0]); nt.links.new(big.outputs["Fac"], mx.inputs[2])
bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .2; bp.inputs["Distance"].default_value = .02
nt.links.new(mx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(L / 2, 0, 2), rotation=(math.pi / 2, 0, 0)); w = bpy.context.object; w.scale = (L + 6, 6, 1); bpy.ops.object.transform_apply(scale=True); w.data.materials.append(W)
fl, _, _ = mat("zemin", (.035, .026, .02), .45); box(L / 2, -2, -.05, L + 6, 4, .1, fl)
golge, _, _ = mat("supurgelik", (.05, .042, .036), .5); box(L / 2, -.004, .018, L + 6, .012, .036, golge)   # gömme süpürgelik: ince gölge çizgisi
cer, _, _ = mat("cerceve", (.028, .021, .016), .38); pir, _, _ = mat("pirinc", (.62, .42, .2), .28, 1)
pas, _, _ = mat("paspartu", (.8, .76, .69), .9)
for name, x, fw, fh in PICS:
    e = .13; pw, ph = fw - 2 * e, fh - 2 * e          # dış ölçü; paspartu içeride
    M, pt, pb = mat(name, (1, 1, 1), .55); im = bpy.data.images.load(f"{src}/{name}.webp"); iw, ih = im.size
    t = pt.nodes.new("ShaderNodeTexImage"); t.image = im; pt.links.new(t.outputs[0], pb.inputs["Base Color"]); pt.links.new(t.outputs[0], pb.inputs["Emission Color"]); pb.inputs["Emission Strength"].default_value = .3
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, -.03, CY), rotation=(math.pi / 2, 0, 0)); p = bpy.context.object; p.scale = (pw, ph, 1); p.data.materials.append(M)
    a, want = iw / ih, pw / ph; su, sv = (want / a, 1) if a > want else (1, a / want)
    for u in p.data.uv_layers[0].data: u.uv = (.5 + (u.uv[0] - .5) * su, .5 + (u.uv[1] - .5) * sv)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, -.026, CY), rotation=(math.pi / 2, 0, 0)); q = bpy.context.object; q.scale = (fw, fh, 1); q.data.materials.append(pas)
    f = .018
    for s in (-1, 1): box(x + s * (fw / 2 + f / 2), -.024, CY, f, .048, fh + 2 * f, cer); box(x, -.024, CY + s * (fh / 2 + f / 2), fw, .048, f, cer)
    top = CY + fh / 2
    cyl(x, -.24, top + .17, .017, .56, pir, (0, math.pi / 2, 0)); cyl(x, -.12, top + .17, .007, .24, pir, (math.pi / 2, 0, 0)); cyl(x, -.006, top + .17, .032, .012, pir, (math.pi / 2, 0, 0))
    l = bpy.data.lights.new("tablo", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = .5, .03; l.energy = 1.5 if GUN else 12; l.color = (1, .8, .58); l.spread = math.radians(150)
    o = bpy.data.objects.new("tablo", l); S.collection.objects.link(o); o.location = (x, -.24, top + .148); o.rotation_euler = (math.radians(24), 0, 0)
def area(x, y, z, e, sx, sy, c, rot=(0, 0, 0)):
    l = bpy.data.lights.new("oda", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y, l.energy, l.color = sx, sy, e, c; o = bpy.data.objects.new("oda", l); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = rot
area(L / 2, -3.4, 2.9, 120 if GUN else 20, L, 1.5, (1, .95, .88) if GUN else (.72, .80, 1), (math.radians(48), 0, 0))
wd = bpy.data.worlds.new("w"); S.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]
bg.inputs[0].default_value, bg.inputs[1].default_value = ((1, .93, .82, 1), .40) if GUN else ((.36, .44, .62, 1), .06)
# revak: görünmez, yalnız gölgesi düşer
P = [(-9, -1)]; x = -8.6
while x < L + 4:
    P += [(x, -1)] + [(x + .62 - .62 * math.cos(math.pi * k / 24), 3.75 + .62 * math.sin(math.pi * k / 24)) for k in range(25)] + [(x + 1.24, -1)]; x += 1.92
P += [(L + 6, -1), (L + 6, 9), (-9, 9)]
me = bpy.data.meshes.new("revak"); me.from_pydata([(a, -2.1, b_) for a, b_ in P], [], [tuple(range(len(P)))]); rv = bpy.data.objects.new("revak", me); S.collection.objects.link(rv); rv.visible_camera = rv.visible_diffuse = rv.visible_glossy = False
l = bpy.data.lights.new("gunes", "SUN"); l.angle = math.radians(1.4 if GUN else 1.8); l.energy, l.color = (3.4, (1, .88, .70)) if GUN else (.32, (.55, .70, 1)); o = bpy.data.objects.new("gunes", l); S.collection.objects.link(o); o.rotation_euler = (math.radians(55), 0, math.radians(-38))
c = bpy.data.cameras.new("c"); c.type = "ORTHO"; c.ortho_scale = L; co = bpy.data.objects.new("c", c); S.collection.objects.link(co); S.camera = co
tilt = math.radians(4); co.location = (L / 2, -3.2, VH / 2 - FLOOR + 3.2 * math.tan(tilt)); co.rotation_euler = (math.pi / 2 - tilt, 0, 0)
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"; S.cycles.max_bounces = 5
S.render.resolution_x, S.render.resolution_y = round(H * L / VH), H; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .55
S.render.filepath = out; bpy.ops.render.render(write_still=True)
