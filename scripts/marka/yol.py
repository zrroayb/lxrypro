import random,mathutils
_r=random.Random(4)
def _yer(x,z):return float(slope(np.array(x*1.),np.array(z*1.)))+.05*float(noise(np.array(x*.6),np.array(z*.6),3,4))
def _sil(r,h,p):
    m=bpy.data.meshes.new('yol');N=16;v=[(r*math.cos(6.28318*i/N),r*math.sin(6.28318*i/N),z) for z in(-h/2,h/2) for i in range(N)]
    m.from_pydata(v,[],[tuple(range(N-1,-1,-1)),tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]);o=bpy.data.objects.new('yol',m);col.objects.link(o);o.location=p;return o
_ma=[a for a in ANIM if a['name']=='tiles'][0]['o'].data.materials[0]
_z=6.7;_n=0
while _z<44:
    _d=_r.uniform(.85,1.15);_sx=YX+.0*math.sin(_z*.14)
    _cut=_r.uniform(.42,.58)*2.3
    for _x0,_x1 in((-1.15,-1.15+_cut-.03),(-1.15+_cut+.03,1.15)):
        _xa,_xb=_sx+_x0,_sx+_x1;_y=max(_yer(_sx,_z+_d/2),_yer(_sx-1,_z+_d/2),_yer(_sx+1,_z+_d/2))+.035
        me=bpy.data.meshes.new('yol');v=[(X,-Z,Y) for Y in(_y-.4,_y) for Z in(_z,_z+_d-.06) for X in(_xa,_xb)]
        me.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]);u=me.uv_layers.new(name='UVMap')
        for l_ in me.loops:
            w=me.vertices[l_.vertex_index].co;u.data[l_.index].uv=(w.x+_n*.37,w.y+w.z)
        me.materials.append(_ma);o=bpy.data.objects.new('yol',me);col.objects.link(o)
    if _n%4==1:
        for _s in(-1,1):
            _xx=_sx+_s*1.75;_yy=_yer(_xx,_z)
            q=_sil(.05,.5,(_xx,-_z,_yy+.25))
            if 'yolm' not in bpy.data.materials:
                k=bpy.data.materials.new('yolm');k.use_nodes=True;k.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.03,.025,.02,1)
                k=bpy.data.materials.new('yole');k.use_nodes=True;b_=k.node_tree.nodes['Principled BSDF'];b_.inputs['Emission Color'].default_value=(1,.62,.3,1);b_.inputs['Emission Strength'].default_value=14
            q.data.materials.append(bpy.data.materials['yolm'])
            q=_sil(.052,.07,(_xx,-_z,_yy+.47));q.data.materials.append(bpy.data.materials['yole'])
            L_=bpy.data.lights.new('yol','POINT');L_.color=(1,.62,.32);L_.energy=16*YI;L_.shadow_soft_size=.08;q=bpy.data.objects.new('yol-p',L_);col.objects.link(q);q.location=(_xx-_s*.15,-_z,_yy+.42)
    for _s in(-1,1):
        for _ in range(2):
            _b=_r.choice(bush);_xx=_sx+_s*_r.uniform(1.55,2.5);_zz=_z+_r.uniform(0,1);_g=_r.uniform(.35,.6)/_b[1]
            o=bpy.data.objects.new('yol-b',_b[0]);col.objects.link(o);o.scale=(_g,)*3;o.rotation_euler=(0,0,_r.random()*6);o.location=(_xx,-_zz,_yer(_xx,_zz)-.04)
    _z+=_d;_n+=1
for _ in range(520):
    _xx=_r.uniform(-26,24);_zz=6.6+27*_r.random()**1.3
    if abs(_xx-YX)<2.6:continue
    _k=math.sin(_xx*.55+1)+math.sin(_zz*.6+_xx*.2)
    if _k<-.35:continue
    _b=_r.choice(bush if _r.random()<.6 else grass);_g=(_r.uniform(.35,.85)/_b[1]) if any(_b is q for q in bush) else _r.uniform(1,1.9)
    o=bpy.data.objects.new('yol-b',_b[0]);col.objects.link(o);o.scale=(_g,)*3;o.rotation_euler=(0,0,_r.random()*6);o.location=(_xx,-_zz,_yer(_xx,_zz)-.04)
for o in [w[0] for w in WILD]+[p[0] for p in PUT]:   # yolun üstünde bitki durmaz
    if abs(o.location.x-YX)<1.4 and -o.location.y>5.6:o.hide_render=True
print('KARE yol',_n,flush=True)
_r=random.Random(11)
for _i in range(1500):
    if _i<420:_s=_r.choice((-1,1));_xx=YX+_s*(1.5+1.6*_r.random()**1.6);_zz=_r.uniform(6.6,36)
    else:
        _xx=_r.uniform(-28,26);_zz=6.6+27*_r.random()**1.2
        if abs(_xx-YX)<2.4 or math.sin(_xx*.42+2)+math.sin(_zz*.5-_xx*.15)<-.5:continue
    _b=_r.choice(bush if _r.random()<.7 else grass);_g=(_r.uniform(.4,.95)*(.62 if _i<420 else 1)/_b[1]) if any(_b is q for q in bush) else _r.uniform(1.2,2.2)
    o=bpy.data.objects.new('yol-b',_b[0]);col.objects.link(o);o.scale=(_g,)*3;o.rotation_euler=(0,0,_r.random()*6);o.location=(_xx,-_zz,_yer(_xx,_zz)-.04)
for o in col.objects:
    if o.name.startswith('yol-b') and -o.location.y<7.5:o.hide_render=True
v=[(X,-Z,Y) for Y in(-.6,-.17) for Z in(6.38,7.0) for X in(YX-1.35,YX+1.35)]
me=bpy.data.meshes.new('yol');me.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]);u=me.uv_layers.new(name='UVMap')
for l_ in me.loops:
    w=me.vertices[l_.vertex_index].co;u.data[l_.index].uv=(w.x,w.y+w.z)
me.materials.append(_ma);col.objects.link(bpy.data.objects.new('yol',me))
