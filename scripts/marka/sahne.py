import bpy,sys,math,numpy as np
D='/tmp/claude-0/s/061202524305/scratchpad/';A=D+'ph/as/';B=D+'mk/b/'
which=sys.argv[1].split(',');RW,RH,SP=map(int,sys.argv[2:5]);OUT=sys.argv[5]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=SP;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.render.resolution_x=RW;s.render.resolution_y=RH;s.render.resolution_percentage=100
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94;s.render.threads_mode='FIXED';s.render.threads=4;return s
def mat(tex=None,col=(.8,.8,.8),size=1,rough=.6,bump=1,tint=None,img=None,metal=0,uv=True):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Base Color'].default_value=(*col,1)
    if img or(not tex and not metal and rough>.3):b.inputs['Specular IOR Level'].default_value=.12
    if img:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(B+img+'.png');t.extension='EXTEND';l.new(t.outputs[0],b.inputs['Base Color'])
    if tex:
        c=n.new('ShaderNodeTexCoord');p=n.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(1/size,)*3;l.new(c.outputs['Object'],p.inputs[0])
        def im(k,cs):
            t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{A}{tex}/2k/{tex}_{k}_2k.jpg');t.image.colorspace_settings.name=cs;t.projection='BOX';t.projection_blend=.1;l.new(p.outputs[0],t.inputs[0]);return t
        d=im('diff','sRGB');x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;l.new(d.outputs[0],x.inputs[6]);x.inputs[7].default_value=(*(tint or(1,1,1)),1);l.new(x.outputs[2],b.inputs['Base Color'])
        l.new(im('rough','Non-Color').outputs[0],b.inputs['Roughness']);h=n.new('ShaderNodeBump');h.inputs['Strength'].default_value=.5*bump;h.inputs['Distance'].default_value=.01*size;l.new(im('disp','Non-Color').outputs[0],h.inputs['Height']);l.new(h.outputs[0],b.inputs['Normal'])
    return m
def box(x,y,z,w,d,h,m,rot=0,bev=.002,top=None):
    """centre x,y, bottom z; top = picture on the upper face"""
    X,Y=w/2,d/2;v=[(-X,-Y,0),(X,-Y,0),(X,Y,0),(-X,Y,0),(-X,-Y,h),(X,-Y,h),(X,Y,h),(-X,Y,h)];f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    e=bpy.data.meshes.new('b');e.from_pydata(v,[],f);u=e.uv_layers.new(name='UVMap');
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[4+i].uv=c
    e.materials.append(m)
    if top:e.materials.append(top);e.polygons[1].material_index=1
    o=bpy.data.objects.new('b',e);o.location=(x,y,z);o.rotation_euler[2]=math.radians(rot);bpy.context.scene.collection.objects.link(o)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
def plane(pts,m):
    e=bpy.data.meshes.new('p');e.from_pydata(pts,[],[(0,1,2,3)]);u=e.uv_layers.new(name='UVMap')
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]):u.data[i].uv=c
    e.materials.append(m);o=bpy.data.objects.new('p',e);bpy.context.scene.collection.objects.link(o);return o
def arches(k,at,rz,rep=2,rx=0):
    """a sheet with the arches of the mark cut out: throws the shadow"""
    c=bpy.data.curves.new('a','CURVE');c.dimensions='2D';c.fill_mode='BOTH'
    def poly(P):
        s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x*k,y*k,0,1)
    W=[9,14,21,31];tot=105*rep;poly([(-400,-60),(tot+400,-60),(tot+400,200),(-400,200)]);x=6
    for i in range(4*rep):
        w=W[i%4];r=w/2;poly([(x,0),(x+w,0)]+[(x+r+r*math.cos(t),55-r+r*math.sin(t)) for t in np.linspace(0,math.pi,24)]);x+=w+6
    o=bpy.data.objects.new('a',c);o.location=at;o.rotation_euler=(math.radians(90+rx),0,math.radians(rz));bpy.context.scene.collection.objects.link(o);o.visible_camera=False;return o
def light(az,el,s=4.2,sky=.55,ang=.6,col=(1,.93,.83),bg=(.55,.7,1)):
    L=bpy.data.lights.new('s','SUN');L.energy=s;L.angle=math.radians(ang);L.color=col;o=bpy.data.objects.new('s',L);o.rotation_euler=(math.radians(90-el),0,math.radians(az));bpy.context.scene.collection.objects.link(o)
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;q=w.node_tree.nodes['Background'];q.inputs[0].default_value=(*bg,1);q.inputs[1].default_value=sky
def cam(e,t,f,dof=None):
    from mathutils import Vector
    c=bpy.data.cameras.new('c');c.lens=f;o=bpy.data.objects.new('c',c);o.location=e;o.rotation_euler=(Vector(t)-Vector(e)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o
    if dof:c.dof.use_dof=True;c.dof.focus_distance=(Vector(t)-Vector(e)).length;c.dof.aperture_fstop=dof
pap=lambda:mat(col=(.86,.87,.86),rough=.75)
def masa():   # desk, units: decimetres
    plane([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],mat('white_stucco',size=9,tint=(.86,.82,.75),bump=.6))
    p=pap();k=mat(col=(.012,.014,.015),rough=.55);r=mat(col=(.012,.014,.015),rough=.6)
    for i in range(3):box(-1.95+i*.02,.25-i*.015,i*.012,2.1,2.97,.012,p,7+i*.5,0)
    box(-1.92,.24,.036,2.1,2.97,.012,p,8,0,mat(img='mektup',rough=.8))
    box(.95,.35,0,2.2,3.07,.09,k,-6,.006,mat(img='dosya',rough=.5))
    for i in range(9):box(-.35+.01*(i%3),-1.42+.008*(i%2),.05+i*.02,.85,.55,.018,r,-16+i%4,0,mat(img='kart1',rough=.6) if i==8 else None)
    box(2.75,-1.0,0,.85,.55,.018,p,11,0,mat(img='kart2',rough=.75));box(2.6,-1.72,0,.85,.55,.018,r,24,0,mat(img='kart1',rough=.6))
    arches(.092,(-8.3,4.9,0),-5,3);light(152,38,6.6,.8)
    cam((.55,-5.6,6.6),(.35,-.25,0),46)
def numune():
    plane([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],mat('concrete_wall_008',size=14,tint=(1.15,1.12,1.06),bump=.4))
    w=mat('raw_plank_wall',size=5,tint=(.95,.72,.5));r=mat(col=(.012,.014,.015),rough=.7)
    X,Y,T,Hh=7.2,3.4,.16,.75
    box(0,0,0,X,Y,.12,w,0,.01);box(0,0,.12,X-2*T,Y-2*T,.02,r,0,0)
    for y in(-Y/2+T/2,Y/2-T/2):box(0,y,.12,X,T,Hh,w,0,.015)
    for x in(-X/2+T/2,X/2-T/2):box(x,0,.12,T,Y-2*T,Hh,w,0,.015)
    S=[mat('rustic_stone_wall_02',size=2.6,bump=2.2,tint=(1.15,1.1,1.02)),mat('white_stucco',size=2.5,bump=1.3,tint=(1.12,1.12,1.1)),mat('weathered_brown_planks',size=2.6,tint=(1.3,.95,.65)),None]
    for i in range(4):
        x=-2.58+i*1.72
        if S[i]:box(x,0,.14,1.5,2.86,.62,S[i],0,.03)
        else:
            for a in range(5):
                for b in range(10):
                    g=np.random.default_rng(a*20+b).uniform(-.05,.05);box(x-.6+a*.3,-1.29+b*.287,.14,.275,.265,.5,mat(col=(.10+g*.3,.42+g,.42+g),rough=.12),0,.012)
        if i<3:box(x+.86,0,.14,.07,Y-2*T,.55,w,0,.006)
    box(.35,-2.95,0,6.4,1.2,.1,mat(col=(.012,.014,.015),rough=.5),-7,.012,mat(img='kutu',rough=.5))
    arches(.128,(-10.5,7.2,0),-5,3);light(148,36,6.6,.85);cam((2.2,-10,9.2),(0,-.75,.2),50)
def anahtar():
    plane([(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],mat('weathered_brown_planks',size=7,tint=(1.25,1,.78),bump=1.2))
    br=mat(col=(.72,.5,.24),rough=.28,metal=1);st=mat(col=(.6,.6,.6),rough=.22,metal=1);r=mat(col=(.012,.014,.015),rough=.55)
    box(.95,.1,.0,1.05,2.0,.09,r,-24,.02,mat(img='etiket',rough=.5))
    def tor(x,y,z,R,q,m,rx=0,ry=0):
        bpy.ops.mesh.primitive_torus_add(location=(x,y,z),major_radius=R,minor_radius=q,major_segments=96,minor_segments=20,rotation=(rx,ry,0));o=bpy.context.object;o.data.materials.append(m);[setattr(f,'use_smooth',True) for f in o.data.polygons]
    def cyl(a,b,q,m):
        from mathutils import Vector
        a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(radius=q,depth=(b-a).length,location=(a+b)/2,vertices=48);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);[setattr(f,'use_smooth',len(f.vertices)==4) for f in o.data.polygons];return o
    tor(.42,1.12,.09,.42,.028,st)
    c=(-.35,1.02);tor(c[0],c[1],.1,.36,.085,br);d=np.array([-.62,-.78]);d/=np.linalg.norm(d);n=np.array([-d[1],d[0]]);P=lambda t,s=0:(c[0]+d[0]*t+n[0]*s,c[1]+d[1]*t+n[1]*s,.1)
    cyl(P(.36),P(2.5),.085,br);cyl(P(.42),P(.5),.13,br);cyl(P(.58),P(.63),.12,br);ang=math.degrees(math.atan2(n[1],n[0]))
    for t,h in((2.0,.42),(2.2,.3),(2.4,.46)):
        q=P(t,h/2);box(q[0],q[1],.045,h,.13,.11,br,ang,.012)
    arches(.05,(-4.2,3.1,0),-6,3);light(150,36,6,.65);cam((.3,-3.6,4.3),(.08,.2,0),52,5.6)
def pano():   # metres
    plane([(-60,-20,0),(60,-20,0),(60,14,0),(-60,14,0)],mat('rectangular_paving',size=3.2,tint=(1.05,1,.93),bump=.6))
    box(0,.12,.16,12,.1,2.4,mat(col=(.05,.05,.05)),0,.01);plane([(-6,.065,.16),(6,.065,.16),(6,.065,2.56),(-6,.065,2.56)],mat(img='pano',rough=.55))
    for x in np.arange(-6,6.1,2):box(x,.3,0,.08,.1,2.7,mat(col=(.35,.35,.35),rough=.4,metal=.8),0,.004)
    w=mat('plastered_wall_02',size=3,tint=(1.1,1.08,1.02));box(-11.2,.9,0,10,1.2,3.6,w,0,.03);box(11.6,.9,0,10.6,1.2,3.1,mat('rustic_stone_wall_02',size=2.4,bump=2,tint=(1.1,1.05,1)),0,.02)
    box(0,-3.3,-.02,120,.35,.16,mat('concrete_wall_008',size=3),0,.02);plane([(-60,-20,.005),(60,-20,.005),(60,-3.4,.005),(-60,-3.4,.005)],mat('concrete_wall_008',size=5,tint=(.34,.34,.35),bump=.6))
    from PIL import Image
    im=Image.open(D+'fkh/0000.jpg').convert('RGB');W,H=im.size;im.crop((0,0,W,int(H*.5))).save(B+'koy.png')
    m=bpy.data.materials.new('k');m.use_nodes=True;n=m.node_tree.nodes;e=n.new('ShaderNodeEmission');t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(B+'koy.png');m.node_tree.links.new(t.outputs[0],e.inputs[0]);e.inputs[1].default_value=1.0;m.node_tree.links.new(e.outputs[0],n['Material Output'].inputs[0]);o=plane([(-75,60,-6),(75,60,-6),(75,60,41),(-75,60,41)],m);o.visible_shadow=False;o.visible_diffuse=False
    import glob
    for t,x,y,k,r in(('island_tree_02',-3.2,3.4,1.0,20),('island_tree_01',5.2,4.2,1.0,140),('island_tree_02',-9.5,4.6,1.1,200)):
        g=glob.glob(A+t+'/**/*.gltf',recursive=True)+glob.glob(A+t+'/**/*.blend',recursive=True)
        if not g:print('OK yok',t);continue
        old=set(bpy.data.objects)
        if g[0].endswith('gltf'):bpy.ops.import_scene.gltf(filepath=g[0])
        else:
            with bpy.data.libraries.load(g[0]) as (a,b):b.objects=a.objects
            for o in b.objects:
                if o and o.name not in bpy.context.scene.collection.objects:bpy.context.scene.collection.objects.link(o)
        new=[o for o in set(bpy.data.objects)-old if o.type=='MESH'];zz=[ (o.matrix_world@__import__('mathutils').Vector(c)) for o in new for c in o.bound_box];h=max(q.z for q in zz);print('OK agac',t,len(new),h,flush=True)
        e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e)
        for o in new:
            if not o.parent or o.parent not in new:o.parent=e
        e.location=(x,y,0);e.scale=(4.6*k/h,)*3;e.rotation_euler[2]=math.radians(r)
    light(-38,40,5.2,.9,.5);cam((-2.6,-12.2,1.6),(-.1,0,1.95),29)
for n in which:
    s=reset();globals()[n]();s.render.filepath=f'{OUT}/{n}.jpg';bpy.ops.render.render(write_still=True);print('OK',n,flush=True)
