# Bodrum house in Cycles. python scene.py out.png w h samples cam  (cam: day|phone|dusk)
import bpy,json,math,random,sys,os
import numpy as np
from mathutils import Vector,Matrix,Euler
D=os.environ.get('RENDER_DIR','render-cache')+'/';A=D+'ph/as/'
out,W,Hh,spp,cam=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;R=random.Random(4);rng=np.random.default_rng(4)
col=S.collection
def img(p,data=False):
    i=bpy.data.images.load(p,check_existing=True)
    if data:i.colorspace_settings.name='Non-Color'
    return i
def mat(name,tex=None,size=1,color=(.8,.8,.8),rough=.6,bump=1,tint=None,mixc=0,hue=None,bevel=.006,metal=0,res='2k',gain=1,vary=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    bv=None
    if bevel:
        bv=n.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=bevel;bv.samples=4;l.new(bv.outputs[0],b.inputs['Normal'])
    c=(*color,1)
    if not tex:
        if vary:
            a=n.new('ShaderNodeAttribute');a.attribute_name='Col';l.new(a.outputs[0],b.inputs['Base Color'])
        else:b.inputs['Base Color'].default_value=c
        return m
    uv=n.new('ShaderNodeUVMap');uv.uv_map='UVMap';mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/size,)*3;l.new(uv.outputs[0],mp.inputs[0])
    def t(k,data):
        q=n.new('ShaderNodeTexImage');q.image=img(f'{A}{tex}/{res}/{tex}_{k}_{res}.jpg',data);l.new(mp.outputs[0],q.inputs[0]);return q
    d=t('diff',False);h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=1 if hue is None else hue;h.inputs['Value'].default_value=gain;l.new(d.outputs[0],h.inputs['Color'])
    x=n.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[0].default_value=mixc;l.new(h.outputs[0],x.inputs[6]);x.inputs[7].default_value=c;l.new(x.outputs[2],b.inputs['Base Color'])
    l.new(t('rough',True).outputs[0],b.inputs['Roughness'])
    nm=n.new('ShaderNodeNormalMap');nm.uv_map='UVMap';nm.inputs['Strength'].default_value=bump;l.new(t('nor_gl',True).outputs[0],nm.inputs['Color'])
    if bv and 0:pass
    l.new(nm.outputs[0],b.inputs['Normal'])
    return m
M={
 'panel':mat('panel','white_stucco',1.6,(.80,.775,.73),bump=1.2,mixc=.6),
 'masonry':mat('masonry','rustic_stone_wall_02',2.3,(.62,.55,.45),bump=1.3,mixc=.18,hue=.75,gain=1.55),
 'tiles':mat('tiles','plastered_wall_02',2.2,(.50,.435,.35),bump=.5,mixc=.6),
 'stone':mat('stone',None,1,(.52,.46,.38),.55,bevel=.012),
 'wood':mat('wood','weathered_brown_planks',1.2,(.30,.20,.125),bump=.7,mixc=.45,gain=1.5),
 'metal':mat('metal',None,1,(.035,.032,.03),.38,bevel=.004,metal=.3),
 'room':mat('room',None,1,rough=.55,bevel=.018,vary=True),
 'dug':mat('dug','dry_ground_rocks',1.5,(.3,.2,.12),bump=1),
}
g=bpy.data.materials.new('glass');g.use_nodes=True;b=g.node_tree.nodes['Principled BSDF'];b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=0;b.inputs['IOR'].default_value=1.5;b.inputs['Base Color'].default_value=(.93,.96,.95,1)
# shadow rays pass through panes
nt=g.node_tree;lp=nt.nodes.new('ShaderNodeLightPath');tr=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader');nt.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);nt.links.new(b.outputs[0],mx.inputs[1]);nt.links.new(tr.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs[0]);M['glass']=g

def mesh(name,v,f,mat_,uv=None,colr=None,smooth=False):
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f)
    if uv is not None:
        u=m.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.asarray(uv,dtype=np.float32).ravel())
    if colr is not None:
        c=m.color_attributes.new('Col','FLOAT_COLOR','CORNER');c.data.foreach_set('color',np.asarray(colr,dtype=np.float32).ravel())
    if mat_:m.materials.append(mat_)
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    m.update();o=bpy.data.objects.new(name,m);col.objects.link(o);return o
# boxes: x,y,z(three) -> x,-z,y
def boxes(name,L,mt,jitter=False):
    V=[];F=[];U=[];C=[]
    for b in L:
        x,y,z,w,h,d=b[:6];X=(x,x+w);Y=(-z-d,-z);Z=(y,y+h);o=len(V)
        V+=[(X[i],Y[j],Z[k]) for k in(0,1) for j in(0,1) for i in(0,1)]
        du,dv=(R.random()*7,R.random()*7) if jitter else (0,0)
        for q,ax in(((0,2,3,1),2),((4,5,7,6),2),((0,1,5,4),1),((2,6,7,3),1),((0,4,6,2),0),((1,3,7,5),0)):
            F.append([o+i for i in q])
            for i in q:
                p=V[o+i]
                u=(p[0],p[1]) if ax==2 else (p[0],p[2]) if ax==1 else (p[1],p[2])
                if jitter: # grain runs along the longest edge
                    n=max(range(3),key=lambda e:(w,d,h)[e]);r=[e for e in range(3) if e!=n and e!=ax]
                    a=r[0] if r else (0 if n else 1);u=(p[n],p[a]) if ax!=n else (p[(n+1)%3],p[(n+2)%3])
                U.append((u[0]+du,u[1]+dv));C.append((*b[6:9],1))
    return mesh(name,V,F,mt,U,C)
J=json.load(open(D+'house.json'))
for part in J:
    for m,L in J[part]:
        if m=='tiles':
            # lay real slabs with open joints instead of one big sheet
            T=[]
            for b in L:
                x,y,z,w,h,d=b[:6];top=y+h;T.append([x,y,z,w,h-.03,d,.3,.27,.23]);r=0;zz=z
                while zz<z+d-.01:
                    q=min(.6,z+d-zz);xx=x-(r%2)*.6
                    while xx<x+w-.01:
                        a=max(xx,x);e=min(xx+1.2,x+w)
                        if e-a>.02:T.append([a+.004,top-.035,zz+.004,e-a-.008,.035+R.uniform(-.0015,.0015),q-.008,1,1,1])
                        xx+=1.2
                    zz+=.6;r+=1
            boxes('tiles',T,M['tiles'],True)
        else:boxes(part+m,L,M[m],m=='wood')

def slope(x,z):
    ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    d=np.maximum(0,-13.5-z);s=np.maximum(0,np.abs(x)-26)
    wv=np.sin(x*.031+1.3)*np.cos(z*.027)+.5*np.sin(x*.083+z*.061)+.25*np.sin(x*.19-z*.17)
    return -.35-40*ss(0,150,d)-3*ss(0,12,d)+(ss(6,40,d)+.8*ss(0,30,s))*wv*1.6+np.where(z>-13.5,s*.05,0)
def noise(x,y,seed,oct=6):
    r=np.random.default_rng(seed);v=0;a=1
    for o in range(oct):
        for _ in range(3):
            an=r.uniform(0,6.28);p=r.uniform(0,6.28);f=2**o*r.uniform(.7,1.4);v=v+a*np.sin((x*np.cos(an)+y*np.sin(an))*f+p)
        a*=.5
    return v/3
def grid(name,xs,zs,fn,mt,hole=None):
    X,Z=np.meshgrid(xs,zs);Y=fn(X,Z);n=len(xs);V=np.stack([X,-Z,Y],-1).reshape(-1,3)
    i=np.arange((len(zs)-1)*n).reshape(-1,n)[:,:-1].ravel()
    if hole is not None:
        cx=X.ravel()[i];cz=Z.ravel()[i];i=i[~hole(cx,cz)]
    F=np.stack([i,i+n,i+n+1,i+1],-1)
    U=V[F.ravel()][:,:2];return mesh(name,V.tolist(),F.tolist(),mt,U,smooth=True)
dens=lambda a,b,n,p=1.6:np.sign(np.linspace(-1,1,n))*np.abs(np.linspace(-1,1,n))**p*(b-a)/2+(a+b)/2
soil=mat('soil','rocky_trail',3.2,(.42,.33,.2),bump=1.2,mixc=.35,gain=1.35,bevel=0)
grid('land',dens(-260,260,420),dens(-280,120,380)+50,lambda x,z:slope(x,z)+.05*noise(x*.6,z*.6,3,4),soil,lambda x,z:(x>-17.6)&(x<-9.8)&(z>-12.9)&(z<4.2))

# ---- water
def water(name,size,color,strength,scale):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];return m,n,l,b
m,n,l,b=water('sea',0,0,0,0);b.inputs['Base Color'].default_value=(.006,.05,.085,1);b.inputs['Roughness'].default_value=.09;b.inputs['IOR'].default_value=1.33
tc=n.new('ShaderNodeTexCoord');prev=None
for sc,st,d in((.035,.55,1.2),(.16,.45,.35),(.8,.35,.07)):
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc*.45,sc,sc);mp.inputs['Rotation'].default_value=(0,0,.35);l.new(tc.outputs['Object'],mp.inputs[0])
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1;t.inputs['Detail'].default_value=5;l.new(mp.outputs[0],t.inputs['Vector'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=d*2.2;l.new(t.outputs[0],bp.inputs['Height'])
    if prev:l.new(prev.outputs[0],bp.inputs['Normal'])
    prev=bp
l.new(prev.outputs[0],b.inputs['Normal'])
SEA=-34;mesh('sea',[(-6000,60,SEA),(6000,60,SEA),(6000,12000,SEA),(-6000,12000,SEA)],[(0,1,2,3)],m)
# pool: mosaic shell with real water in it
px0,px1,pz0,pz1=-16.6,-10.8,-12.4,3.2
pm=mat('mosaic',None,1,(.36,.60,.60),.3,bevel=0);n=pm.node_tree.nodes;l=pm.node_tree.links
uv=n.new('ShaderNodeUVMap');bk=n.new('ShaderNodeTexBrick');bk.offset=0;bk.inputs['Scale'].default_value=10;bk.inputs['Mortar Size'].default_value=.02;bk.inputs['Brick Width'].default_value=.5;bk.inputs['Row Height'].default_value=.5
bk.inputs['Color1'].default_value=(.30,.56,.57,1);bk.inputs['Color2'].default_value=(.42,.66,.65,1);bk.inputs['Mortar'].default_value=(.6,.7,.68,1);l.new(uv.outputs[0],bk.inputs[0]);l.new(bk.outputs[0],n['Principled BSDF'].inputs['Base Color'])
boxes('shell',[[px0,-1.45,pz0,px1-px0,.05,pz1-pz0,1,1,1],[px0-.02,-1.55,pz0,.03,1.6,pz1-pz0,1,1,1],[px1-.01,-1.55,pz0,.03,1.6,pz1-pz0,1,1,1],[px0,-1.55,pz1-.01,px1-px0,1.6,.03,1,1,1],[px0,-1.55,pz0-.1,px1-px0,1.545,.11,1,1,1]],pm)
w=bpy.data.materials.new('pool');w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;b=n['Principled BSDF'];b.inputs['Transmission Weight'].default_value=1;b.inputs['Roughness'].default_value=0;b.inputs['IOR'].default_value=1.33;b.inputs['Base Color'].default_value=(.80,.95,.96,1)
tc=n.new('ShaderNodeTexCoord');t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.7;t.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],t.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;bp.inputs['Distance'].default_value=.05;l.new(t.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
lp=n.new('ShaderNodeLightPath');tr=n.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.75,.93,.94,1);mx=n.new('ShaderNodeMixShader');l.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);l.new(b.outputs[0],mx.inputs[1]);l.new(tr.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n['Material Output'].inputs[0])
mesh('water',[(px0,-pz1,.03),(px1,-pz1,.03),(px1,-pz0+.1,.03),(px0,-pz0+.1,.03)],[(0,1,2,3)],w)

# ---- far land and the white village
def haze(m,dist):
    n=m.node_tree.nodes;l=m.node_tree.links;o=n['Material Output'];src=o.inputs[0].links[0].from_socket
    c=n.new('ShaderNodeCameraData');f=n.new('ShaderNodeMath');f.operation='DIVIDE';f.inputs[1].default_value=-dist;l.new(c.outputs['View Distance'],f.inputs[0]);g=n.new('ShaderNodeMath');g.operation='EXPONENT';l.new(f.outputs[0],g.inputs[0])
    e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.50,.63,.76,1) if cam!='dusk' else (.62,.45,.38,1);e.inputs[1].default_value=.5 if cam!='dusk' else .2
    x=n.new('ShaderNodeMixShader');l.new(g.outputs[0],x.inputs[0]);l.new(e.outputs[0],x.inputs[1]);l.new(src,x.inputs[2]);l.new(x.outputs[0],o.inputs[0])
far=mat('far','aerial_grass_rock',90,(.17,.16,.10),bump=1,mixc=.45,bevel=0)
hv=[]
for cx,cz,a,bb,h,nh,sd in((330,-1500,760,300,190,620,1),(-560,-1900,560,200,150,260,2),(-60,-2900,620,180,150,0,3),(1500,-2300,900,340,330,90,4),(-1900,-2500,800,300,280,90,5),(300,-4600,2600,500,430,0,6)):
    def top(x,z,cx=cx,cz=cz,a=a,bb=bb,h=h,sd=sd):
        u=(x-cx)/a;v=(z-cz)/bb;q=np.clip(1-u*u,0,1)**.9*np.clip(1-v*v,0,1)
        nn=noise(x/170,z/170,sd,7);return SEA-6+h*q*(.78+.36*nn)
    grid('far%d'%sd,np.linspace(cx-a,cx+a,260),np.linspace(cz-bb,cz+bb,120),top,far)
    k=t0=0
    while k<nh and t0<nh*30:
        t0+=1;x=cx+a*R.uniform(-.9,.9);z=cz+bb*R.uniform(.2,.95);y=float(top(np.array(x),np.array(z)))
        if y<SEA+3 or y>SEA+h*.30 or noise(x/80,z/80,sd+20,3)<R.uniform(-.3,.35):continue
        k+=1;hv.append((x,y,z,R.uniform(7,12),R.uniform(7,10),R.choice((0,0,1)),R.uniform(-.25,.25)))
V=[];F=[];C=[]
def bx(cx,cz,y0,w,d,h,an,c):
    o=len(V);ca,sa=math.cos(an),math.sin(an)
    for k in(y0,y0+h):
        for j in(-d/2,d/2):
            for i in(-w/2,w/2):V.append((cx+i*ca-j*sa,-(cz+i*sa+j*ca),k))
    for q in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):F.append([o+i for i in q]);C.extend([(*c,1)]*4)
for x,y,z,w,d,two,an in hv:
    c=R.choice(((.80,.78,.74),(.74,.72,.67),(.84,.83,.80)));h=6.2 if two else 3.4
    bx(x,z,y-3,w,d,3+h,an,c);ca,sa=math.cos(an),math.sin(an)
    if R.random()<.6:bx(x+w*.55*ca,z+w*.55*sa,y-3,w*.7,d*.8,6.2,an,c)
    for f in range(2 if two else 1):
        for i in range(int(w//2.6)):
            q=-w/2+1.4+i*2.6;bx(x+q*ca-(d/2)*sa,z+q*sa+(d/2)*ca,y+.9+f*3,1.1,.12,1.4,an,(.06,.07,.08))
haze(far,3400);mesh('village',V,F,mat('vil',None,1,rough=.8,bevel=0,vary=True),colr=C);haze(bpy.data.materials['vil'],3400)

# ---- plants from Poly Haven
def load(a,ok=lambda n:True):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{A}{a}/1k/{a}_1k.gltf');new=[o for o in bpy.data.objects if o not in before]
    r=[]
    for o in new:
        if o.type=='MESH' and ok(o.name):
            mw=o.matrix_world.copy();o.data.transform(mw);b=[Vector(c) for c in o.data.vertices.data.id_data.vertices[0:0]] if 0 else None
            co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3)
            lo,hi=co.min(0),co.max(0);o.data.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])));r.append((o.data,float(hi[2]-lo[2]),o.name))
    for o in new:bpy.data.objects.remove(o)
    print(a,[(x[2],round(x[1],2),len(x[0].polygons)) for x in r]);return r
def put(me,x,z,y,s,rz=None,tilt=0):
    o=bpy.data.objects.new('i',me);col.objects.link(o);o.location=(x,-z,y);o.scale=(s,)*3;o.rotation_euler=(R.uniform(-tilt,tilt),R.uniform(-tilt,tilt),R.uniform(0,6.28) if rz is None else rz);return o
def tone(mats,sat,val,hue=.5):
    for m in mats:
        if not m or not m.use_nodes:continue
        nt=m.node_tree;b=next((q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'),None)
        if not b or not b.inputs['Base Color'].links:continue
        lk=b.inputs['Base Color'].links[0];src=lk.from_socket;h=nt.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=val;h.inputs['Hue'].default_value=hue;nt.links.new(src,h.inputs['Color']);nt.links.new(h.outputs[0],b.inputs['Base Color'])
ol=load('island_tree_01')+load('island_tree_02')
tone({m for q in ol for m in q[0].materials},.62,1.45)
T1=ol[0];T2=ol[-1]
def tree(t,x,z,y,h,rz=None):put(t[0],x,z,y,h/t[1],rz)
tree(T1,11.6,8.9,.35,6.2,1.2);tree(T1,-14.2,-17.2,-3.4,7.4,2.4);tree(T2,-22.6,-7.5,-.5,5,.4)
for x,z,h in((19.5,-3,6.4),(23,5,5.6),(21.5,-11,6.5),(30,-4,6.5),(36,6,6),(28,13,5.6),(41,-10,7),(-26,-20,5.5),(47,2,6),(34,-18,6)):tree(R.choice((T1,T2)),x,z,float(slope(np.array(x*1.),np.array(z*1.)))-.1,h)
bush=load('searsia_burchellii')+load('searsia_lucida')+load('othonna_cerarioides')+load('wild_rooibos_bush');tone({m for q in bush for m in q[0].materials},.72,2.3)
grass=load('grass_medium_02');tone({m for q in grass for m in q[0].materials},.62,1.9,.46)
out_=lambda x,z:not(-21<x<16 and -13.2<z<10.8)
n=0
while n<1500:
    x,z=(R.uniform(-60,70),R.uniform(-60,34)) if n%3 else (R.uniform(-40,30),R.uniform(-32,-13.4))
    if not out_(x,z) or (x<-12 and z>4 and n%9):continue
    if z>0 and x<10 and R.random()<.8:continue
    b=R.choice(bush);y=float(slope(np.array(x),np.array(z)));put(b[0],x,z,y-.05,R.uniform(.5,1.5)/b[1],tilt=.1);n+=1
big=[b for b in bush if b[1]>.5]
for _ in range(2600):
    x=R.uniform(-170,170);z=R.uniform(-150,-40);y=float(slope(np.array(x),np.array(z)))
    if y>SEA+2:b=R.choice(big);put(b[0],x,z,y-.1,R.uniform(1,2.6)/b[1])
cl=[(R.uniform(-40,45),R.uniform(-20,32),R.uniform(.5,2)) for _ in range(330)]
for _ in range(9000):
    cx,cz,r=R.choice(cl);x=cx+R.gauss(0,r);z=cz+R.gauss(0,r)
    if out_(x,z):b=R.choice(grass);put(b[0],x,z,float(slope(np.array(x),np.array(z)))-.02,R.uniform(.7,1.5),tilt=.15)
# beds: grey-green shrubs, close planting
bed=[b for b in bush if b[1]>.25 and not any(q in b[2] for q in('burch','rooibos'))]
for x0,x1,z0,z1 in((-18.9,-11.5,8.65,9.5),(2.9,14.3,8.05,9.45)):
    for _ in range(int((x1-x0)*7)):b=R.choice(bed);put(b[0],R.uniform(x0,x1),R.uniform(z0,z1),.3,R.uniform(.45,.85)/b[1],tilt=.12)
pot=load('potted_plant_01')
def group(L,x,z,y,h):
    H=max(q[1] for q in L)
    for q in L:put(q[0],x,z,y,h/H,1)
# ---- bougainvillea: papery bracts in threes
def bracts(n,spots,color,size,name):
    V=[];F=[];C=[]
    for i in range(n):
        x,y,z,a,bb,c=R.choice(spots);q=lambda:(R.random()+R.random()+R.random())/1.5-1
        p=Vector((x+q()*a,-(z+q()*c),y+q()*bb));rot=Euler((R.uniform(-1.1,1.1),R.uniform(-1.1,1.1),R.uniform(0,6.28)));s=size*R.uniform(.7,1.3);k=R.uniform(.65,1.2)
        for t in range(3 if name=='bloom' else 1):
            e=Matrix.Rotation(t*2.1,3,'Z');o=len(V)
            for v in((0,0,0),(-.42,.5,.22),(0,1,.38),(.42,.5,.22)):V.append(p+rot.to_matrix()@(e@(Vector(v)*s)))
            F.append((o,o+1,o+2,o+3));C.extend([(color[0]*k,color[1]*k,color[2]*k,1)]*4)
    m=mat(name,None,1,rough=.6,bevel=0,vary=True);n_=m.node_tree;b=n_.nodes['Principled BSDF'];t=n_.nodes.new('ShaderNodeBsdfTranslucent');a=n_.nodes['Attribute'] if 'Attribute' in n_.nodes else next(q for q in n_.nodes if q.type=='ATTRIBUTE');n_.links.new(a.outputs[0],t.inputs[0]);mx=n_.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.4;n_.links.new(b.outputs[0],mx.inputs[1]);n_.links.new(t.outputs[0],mx.inputs[2]);n_.links.new(mx.outputs[0],n_.nodes['Material Output'].inputs[0])
    mesh(name,V,F,m,colr=C)
vine=[]
for _ in range(120):
    t=R.random();vine.append((-2.5-R.random()**1.6*3.6,3.08+R.uniform(0,.22),4.7+R.random()*3.6,.34,.16,.34))
for _ in range(46):y=R.uniform(.5,3);vine.append((-2.75+R.uniform(-.1,.1),y,8.15+R.uniform(-.1,.1),.2+.05*y,.25,.2+.05*y))
for _ in range(60):t=R.random()**1.3;vine.append((-2.3+R.uniform(-.25,.9)*(1-t*.5),3.1+t*2.6,5.22,.24,.24,.1))
for _ in range(34):t=R.random();vine.append((8.02,.3+t*3.2,4.25+R.uniform(-.5,.4)*t,.14,.25,.24))
bracts(17000,vine,(.62,.035,.20),.036,'bloom');bracts(21000,vine,(.07,.115,.035),.055,'vleaf')
# ---- linen curtains behind the glass
def curtain(x0,z0,x1,z1,y0,y1):
    n=int(math.hypot(x1-x0,z1-z0)/.025);V=[];dx,dz=(x1-x0)/n,(z1-z0)/n;L=math.hypot(dx,dz)
    for i in range(n+1):
        o=.045*math.sin(i*.62)+.015*math.sin(i*.23);X=x0+dx*i-dz/L*o;Z=z0+dz*i+dx/L*o;V+=[(X,-Z,y0),(X,-Z,y1)]
    return mesh('curtain',V,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)],cm,smooth=True)
cm=mat('linen',None,1,(.82,.79,.73),.9,bevel=0);t=cm.node_tree.nodes.new('ShaderNodeBsdfTranslucent');t.inputs[0].default_value=(.8,.77,.7,1);mx=cm.node_tree.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.5;cm.node_tree.links.new(cm.node_tree.nodes['Principled BSDF'].outputs[0],mx.inputs[1]);cm.node_tree.links.new(t.outputs[0],mx.inputs[2]);cm.node_tree.links.new(mx.outputs[0],cm.node_tree.nodes['Material Output'].inputs[0])
curtain(-7.45,-3.5,-7.45,-2.7,.17,2.9);curtain(-7.45,2.0,-7.45,2.75,.17,2.9);curtain(-.05,-3.8,-.05,-3,3.24,5.9);curtain(-.05,.1,-.05,.85,3.24,5.9);curtain(-6.9,-4.5,-6.1,-4.5,.17,2.9);curtain(-3,-4.5,-2.3,-4.5,.17,2.9)

# ---- lamps for the evening
def lamp(x,z,y,p,size=.25,c=(1,.62,.32),kind='AREA'):
    L=bpy.data.lights.new('l',kind);L.energy=p;L.color=c
    if kind=='AREA':L.size=size
    else:L.shadow_soft_size=size
    o=bpy.data.objects.new('l',L);o.location=(x,-z,y);col.objects.link(o);return o
if cam=='dusk':
    for x,z in((-6,-2.6),(-6,1.2),(-3.6,-.8),(2,-2),(5.5,-2),(3.8,3),(6.6,3)):lamp(x,z,2.85,75,.5)
    for x,z in((1.4,-1.8),(1.4,1.4),(5,-1.6),(4.6,2.6)):lamp(x,z,5.85,60,.5)
    for x in(-8.2,-6.2,-4.2):lamp(x,6.4,2.65,16,.1)
    for z in(-11,-8,-5,-2,1.5):
        o=lamp(-10.86,z,-.55,38,.25,(.45,.9,1));o.rotation_euler=(0,math.radians(80),0)
    for x,z in((11.4,8.6),(-14.2,-16.6)):o=lamp(x,z+.8,.6 if z>0 else -2.6,55,.15);o.rotation_euler=(math.pi*.92,0,0)
    lamp(-2,5.6,.2,14,.1).rotation_euler=(math.pi*.95,0,0)
# ---- sky, sun, camera
dusk=cam=='dusk'
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;n=wd.node_tree.nodes;l=wd.node_tree.links
hd='qwantani_late_afternoon_puresky' if dusk else 'kloofendal_43d_clear_puresky'
e=n.new('ShaderNodeTexEnvironment');e.image=img(f'{A}{hd}/{hd}_2k.hdr')
px=np.empty(e.image.size[0]*e.image.size[1]*4,np.float32);e.image.pixels.foreach_get(px);px=px.reshape(e.image.size[1],e.image.size[0],4)[...,:3].sum(-1)
iy,ix=np.unravel_index(px.argmax(),px.shape);u=(ix+.5)/px.shape[1];el=((iy+.5)/px.shape[0]-.5)*180;az0=(.5-u)*360  # direction angle from +x, counter-clockwise
print('sun',az0,el,px.max())
mp=n.new('ShaderNodeMapping');tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs[0],mp.inputs[0]);l.new(mp.outputs[0],e.inputs[0]);l.new(e.outputs[0],n['Background'].inputs[0])
want=172 if not dusk else 118 # sun from the left, a touch behind the house
mp.inputs['Rotation'].default_value=(0,0,math.radians(az0+180-want) if 0 else math.radians(az0-want))
n['Background'].inputs[1].default_value=.75 if not dusk else .3
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);col.objects.link(co);S.camera=co
eye,look,fov,sh={'day':((-25.4,14.4,3.3),(-5.9,-2.6),53,-.035),'dusk':((-25.4,14.4,3.3),(-5.9,-2.6),53,-.035),'phone':((-22.6,11.9,3.1),(-6.9,-1.6),52,-.05)}[cam]
co.location=(eye[0],-eye[1],eye[2]);co.rotation_euler=(math.pi/2,0,math.atan2(-(look[0]-eye[0]),-(look[1]-eye[1])));c.sensor_fit='HORIZONTAL';c.angle=math.radians(fov) if cam!='phone' else math.radians(46);c.shift_y=sh;c.clip_end=20000
S.render.engine='CYCLES';C_=S.cycles;C_.samples=spp;C_.use_adaptive_sampling=True;C_.adaptive_threshold=.03;C_.use_denoising=True;C_.denoiser='OPENIMAGEDENOISE';C_.max_bounces=8;C_.transparent_max_bounces=16;C_.sample_clamp_indirect=6;C_.caustics_reflective=False;C_.caustics_refractive=False;S.render.use_persistent_data=True
S.render.resolution_x=W;S.render.resolution_y=Hh;S.render.filepath=out
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.1 if not dusk else .75
import time;t0=time.time();bpy.ops.render.render(write_still=True);print('SURE',round(time.time()-t0))
if len(sys.argv)>6:bpy.ops.wm.save_as_mainfile(filepath=sys.argv[6])
