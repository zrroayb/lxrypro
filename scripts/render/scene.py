# Bodrum house in Cycles. python scene.py out.png w h samples cam  (cam: day|phone|dusk)
import bpy,bmesh,json,math,random,sys,os
import numpy as np
from mathutils import Vector,Matrix,Euler
D=__import__('os').environ.get('RENDER_DIR','./render/');A=D+'ph/as/'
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
    if tex.startswith('my:'):
        base=D+'my/'+tex[3:]
        def t(k,data):
            if k=='rough':
                q=n.new('ShaderNodeValue');q.outputs[0].default_value=rough;return q
            q=n.new('ShaderNodeTexImage');q.image=img(base+('_diff.jpg' if k=='diff' else '_nor.png'),data);l.new(mp.outputs[0],q.inputs[0]);return q
    else:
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
 'panel':mat('panel','my:siva',1.9,(.80,.775,.73),.85,bump=.2,mixc=.78,gain=1.2,hue=.3),
 'masonry':mat('masonry','my:tas',7.6,(.62,.55,.45),.85,bump=1.1,mixc=.06,hue=.95,gain=1.75),
 'tiles':mat('tiles','my:zemin',2.4,(.50,.44,.36),.62,bump=.45,mixc=.42,hue=.65,gain=.78),
 'stone':mat('stone',None,1,(.52,.46,.38),.55,bevel=.012),
 'wood':mat('wood','my:ceviz',1.5,(.30,.19,.11),.5,bump=.5,mixc=.12,gain=1.9,hue=.85),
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
FLO=[];FLU=[]
M['duvar']=mat('duvar','my:duvar',6.5,(.5,.45,.38),.9,bump=1.2,mixc=.05,hue=.95,gain=1.9)
M['parke']=mat('parke','my:ceviz',2.4,(.45,.31,.19),.35,bump=.25,mixc=.25,gain=2.3,hue=.8)
M['fayans']=mat('fayans','my:zemin',1.6,(.58,.53,.46),.16,bump=.1,mixc=.5,hue=.55,gain=.85)
J=json.load(open(D+'house.json'))
for g_ in J['buildHouse']:
    if isinstance(g_[1],list):g_[1]=[b_ for b_ in g_[1] if b_[:4]!=[-7.3,.18,-2.7,4.6]]   # eski halı, yenisinin altından taşıyordu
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
        elif m=='room':
            keep=[]
            for b in L:
                x,y,z,w,h,d=b[:6];floor=h<.04 and w>4;wall=h>2.3
                if floor:(FLO if y<1 else FLU).append(b);continue
                if wall or (x>.5 and y<1.4 and z<1.1):keep.append(b)   # walls and the kitchen; loose furniture is modelled below
            boxes(part+m,keep,M[m])
        elif m=='masonry' and part=='buildTerrace':boxes(part+m,L,M['duvar'])
        else:boxes(part+m,L,M[m],m=='wood')

boxes('buildHousefloor',FLO,M['fayans']);boxes('buildHousefloor2',FLU,M['parke'])
def reach(x,z):   # the modelled hillside ends where the photograph takes over
    a=np.degrees(np.arctan2(x,-(z+13)));return 470-85*np.clip((a-2)/12,0,1)
def slope(x,z):
    ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    d=np.maximum(0,-13.5-z);s=np.maximum(0,np.abs(x)-26)
    wv=np.sin(x*.031+1.3)*np.cos(z*.027)+.5*np.sin(x*.083+z*.061)+.25*np.sin(x*.19-z*.17)
    return -.35-50*ss(0,150,d)-5.5*ss(0,15,d)+(ss(10,60,d)*.9+.5*ss(0,30,s)*(z>4))*wv-np.maximum(0,-x-22)*.10*ss(12,-12,z)+np.where(z>4,np.maximum(0,s)*.03*ss(4,20,z),0)-70*ss(0,60,np.hypot(x,z+13)-reach(x,z))*(z<-13)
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
n=soil.node_tree.nodes;l=soil.node_tree.links;b_=n['Principled BSDF'];src_=b_.inputs['Base Color'].links[0].from_socket
g_=n.new('ShaderNodeNewGeometry');sp_=n.new('ShaderNodeSeparateXYZ');l.new(g_.outputs['Position'],sp_.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=22;mr.inputs[2].default_value=75;l.new(sp_.outputs[1],mr.inputs[0]);mr.inputs[4].default_value=.82
gm=n.new('ShaderNodeMix');gm.data_type='RGBA';l.new(mr.outputs[0],gm.inputs[0]);l.new(src_,gm.inputs[6]);gm.inputs[7].default_value=(.10,.105,.05,1);l.new(gm.outputs[2],b_.inputs['Base Color'])   # maquis on the far slope
grid('land',np.unique(np.round(np.concatenate([dens(-620,620,460),np.arange(-20,12,.2)]),3)),np.unique(np.round(np.concatenate([dens(-540,520,440),np.arange(-15,8,.2)]),3)),lambda x,z:slope(x,z)+.05*noise(x*.6,z*.6,3,4),soil,lambda x,z:(x>-17.6)&(x<-9.8)&(z>-12.9)&(z<4.2))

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
SEA=-60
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

# ---- the view: photographs of the bay, wrapped around the horizon
PR=4000;hs=np.radians(np.linspace(-78,92,171));es=np.radians(np.linspace(-11,7,37));nh=len(hs)
pv=[(PR*math.sin(a),PR*math.cos(a),PR*math.tan(e)) for e in es for a in hs]
pf=[(j*nh+i,j*nh+i+1,(j+1)*nh+i+1,(j+1)*nh+i) for j in range(len(es)-1) for i in range(nh-1)]
pu=[((v%nh)/(nh-1),(v//nh)/(len(es)-1)) for f in pf for v in f]
pm_=bpy.data.materials.new('pano');pm_.use_nodes=True;n=pm_.node_tree.nodes;l=pm_.node_tree.links
q1=n.new('ShaderNodeTexImage');q1.image=img(D+'my/pano.png');q2=n.new('ShaderNodeTexImage');q2.image=img(D+'my/pano_aksam.png')
PMIX=n.new('ShaderNodeMix');PMIX.data_type='RGBA';l.new(q1.outputs[0],PMIX.inputs[6]);l.new(q2.outputs[0],PMIX.inputs[7]);PMIX.inputs[0].default_value=1. if cam=='dusk' else 0.
hu=n.new('ShaderNodeHueSaturation');hu.inputs['Saturation'].default_value=.9;l.new(PMIX.outputs[2],hu.inputs['Color'])
PEM=n.new('ShaderNodeEmission');l.new(hu.outputs[0],PEM.inputs[0]);PEM.inputs[1].default_value=1.15;tr=n.new('ShaderNodeBsdfTransparent');mx=n.new('ShaderNodeMixShader');l.new(q1.outputs[1],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(PEM.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],n['Material Output'].inputs[0])
PANO=mesh('pano',pv,pf,pm_,pu);PANO.visible_diffuse=False;PANO.visible_shadow=False
hv=[]
for _ in range(0):
    a=math.radians(R.uniform(-45,85));d=R.uniform(270,470);x=d*math.sin(a);z=-13-d*math.cos(a)
    if z>-110:continue
    hv.append((x,float(slope(np.array(x),np.array(z)))+3,z,R.uniform(7,12),R.uniform(7,10),R.choice((0,0,1)),R.uniform(-.25,.25)))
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
pass

# ---- plants from Poly Haven
def load(a,ok=lambda n:True):
    before=set(bpy.data.objects);k_='2k' if os.path.exists(f'{A}{a}/2k/{a}_2k.gltf') else '1k';bpy.ops.import_scene.gltf(filepath=f'{A}{a}/{k_}/{a}_{k_}.gltf');new=[o for o in bpy.data.objects if o not in before]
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
bush=load('searsia_lucida')+load('othonna_cerarioides');tone({m for q in bush for m in q[0].materials},.72,2.3)
grass=load('grass_medium_02');tone({m for q in grass for m in q[0].materials},.62,1.9,.46)
out_=lambda x,z:not(-21<x<16 and -13.2<z<10.8)
n=0
while n<1500:
    x,z=(R.uniform(-60,70),R.uniform(-60,34)) if n%3 else (R.uniform(-40,30),R.uniform(-32,-13.4))
    if not out_(x,z) or (x<-12 and z>4 and n%9):continue
    if z>0 and x<10 and R.random()<.8:continue
    b=R.choice(bush);y=float(slope(np.array(x),np.array(z)));put(b[0],x,z,y-.05,(R.uniform(.7,1.2) if 'rooibos' in b[2] else R.uniform(.5,1.5)/b[1]),tilt=.1);n+=1
big=[b for b in bush if b[1]>.5 and 'rooibos' not in b[2]]
for _ in range(2600):
    x=R.uniform(-170,170);z=R.uniform(-150,-40);y=float(slope(np.array(x),np.array(z)))
    if y>SEA+2:b=R.choice(big);put(b[0],x,z,y-.1,R.uniform(1,2.6)/b[1])
for _ in range(30000):
    a=math.radians(R.uniform(-62,97));d=30+440*R.random()**.62;x=d*math.sin(a);z=-13-d*math.cos(a)
    if z>-26 or d>float(reach(np.array(x),np.array(z)))+6:continue
    y=float(slope(np.array(x),np.array(z)))
    if R.random()<.16:q_=R.choice((T1,T2));put(q_[0],x,z,y-.4,R.uniform(3.4,6.5)/q_[1])
    else:b=R.choice(big);put(b[0],x,z,y-.3,R.uniform(1.8,4.6)/b[1]).scale[2]*=.72
cl=[(R.uniform(-40,45),R.uniform(-20,32),R.uniform(.5,2)) for _ in range(330)]
for _ in range(9000):
    cx,cz,r=R.choice(cl);x=cx+R.gauss(0,r);z=cz+R.gauss(0,r)
    if out_(x,z):b=R.choice(grass);put(b[0],x,z,float(slope(np.array(x),np.array(z)))-.02,R.uniform(.7,1.5),tilt=.15)
WILD=[]
def wild(me,x,z,s,tilt=.15):o=put(me,x,z,float(slope(np.array(x),np.array(z)))-.02,s,tilt=tilt);WILD.append((o,s,x));return o
wc=[(R.uniform(-21,15),R.uniform(-13,18),R.uniform(.5,2.2)) for _ in range(150)]
for _ in range(5200):
    cx,cz,q_=R.choice(wc);x=cx+R.gauss(0,q_);z=cz+R.gauss(0,q_)
    if -21<x<16 and -13.2<z<20:b=R.choice(grass);wild(b[0],x,z,R.uniform(.6,1.5))
for _ in range(95):
    x=R.uniform(-20,15);z=R.uniform(-12.8,14);b=R.choice(bush);wild(b[0],x,z,R.uniform(.25,.8)/b[1],.1)
RK=[b[:2] for b in load('boulder_01')+load('namaqualand_boulder_02')+load('stone_01')];tone({m for q in RK for m in q[0].materials},.42,1.35)
for _ in range(420):
    x=R.uniform(-24,17);z=R.uniform(-13,21);b=R.choice(RK);wild(b[0],x,z,min(.34,.035*R.paretovariate(1.5))/b[1],.35)
# beds: grey-green shrubs, close planting
bed=[b for b in bush if b[1]>.25 and not any(q in b[2] for q in('burch','rooibos'))]
for x0,x1,z0,z1 in((-18.9,-11.5,8.65,9.5),(2.9,14.3,8.05,9.45)):
    for _ in range(int((x1-x0)*7)):b=R.choice(bed);put(b[0],R.uniform(x0,x1),R.uniform(z0,z1),.3,R.uniform(.45,.85)/b[1],tilt=.12)
pot=load('potted_plant_01')
def group(L,x,z,y,h):
    H=max(q[1] for q in L)
    for q in L:put(q[0],x,z,y,h/H,1)
# ---- furniture and everyday things
FUR=[]
def reg(o,z,t=.456,x=0):FUR.append((o,z,t+.0009*(x+18)));return o
def fab(name,c,tex='my:hali',mixc=.8,size=.55,bump=.5):return mat(name,tex,size,c,.95,bump=bump,mixc=mixc,hue=.2,gain=1.3,bevel=0)
FB={'krem':fab('krem',(.66,.61,.53)),'keten':fab('keten',(.50,.44,.36)),'beyaz':fab('beyaz',(.80,.78,.74)),'kiremit':fab('kiremit',(.42,.13,.065)),'zeytin':fab('zeytin',(.17,.19,.11)),'lacivert':fab('lacivert',(.05,.09,.16)),'hali':mat('hali','my:hali',1.6,(.5,.44,.36),.98,bump=1,mixc=.3,hue=.5,gain=1.3,bevel=0)}
M['mermer']=mat('mermer','my:zemin',1.2,(.74,.71,.66),.18,bump=0,mixc=.6,hue=.3);M['pirinc']=mat('pirinc',None,1,(.55,.36,.15),.3,bevel=.003,metal=1)
def pil(m,cx,cz,y,w,h,d,p=5.,q=3.,rx=0,rz=0,t=.456):
    # soft box: superellipsoid; small exponents give fuller cushions
    up=h>d*1.2
    if up:h,d=d,h;p,q=5.5,2.5
    elif q>2.7:p,q=max(p,8),4.6
    N=22;V=[];sg=lambda v,e:math.copysign(abs(v)**e,v)
    for i in range(N+1):
        f=-math.pi/2+math.pi*i/N
        for j in range(2*N):
            a=2*math.pi*j/(2*N);V.append((w/2*sg(math.cos(f),2/q)*sg(math.cos(a),2/p),d/2*sg(math.cos(f),2/q)*sg(math.sin(a),2/p),h/2*sg(math.sin(f),2/q)))
    F=[(i*2*N+j,i*2*N+(j+1)%(2*N),(i+1)*2*N+(j+1)%(2*N),(i+1)*2*N+j) for i in range(N) for j in range(2*N)]
    U=[(V[k][0]+V[k][1]*.3,V[k][2]+V[k][1]) for f in F for k in f]
    if up:V=[(a,-c_,b) for a,b,c_ in V];h=d
    o=mesh('pil',V,F,FB.get(m) or M[m],U,smooth=True);o.location=(cx,-cz,y+h/2);o.rotation_euler=(rx,0,rz);return reg(o,cz,t,cx)
def cyl(m,x,z,y0,y1,r0,r1=None,n=40):
    r1=r0 if r1 is None else r1;V=[(x+r*math.cos(2*math.pi*i/n),-z+r*math.sin(2*math.pi*i/n),y) for y,r in((y0,r0),(y1,r1)) for i in range(n)]
    F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))];return reg(mesh('cyl',V,F,FB.get(m) or M[m],[(V[k][0]+V[k][2],V[k][1]) for f in F for k in f]),z,.456,x)
def bxs(m,L,jit=False):
    # static boxes that appear with the furniture: x0,x1,y0,y1,z0,z1
    V=[];F=[];U=[]
    for x0,x1,y0,y1,z0,z1 in L:
        o=len(V);V+=[(x,y,z) for z in(y0,y1) for y in(-z1,-z0) for x in(x0,x1)]
        for f in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):F.append([o+k for k in f]);U+=[(V[o+k][0]+V[o+k][2]*.7,V[o+k][1]+V[o+k][2]) for k in f]
    x0,x1,_,_,z0,z1=L[0];return reg(mesh('fbox',V,F,FB.get(m) or M[m],U),(z0+z1)/2,.456,x0)
def asset(a):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{A}{a}/1k/{a}_1k.gltf');new=[o for o in bpy.data.objects if o not in before];ms=[]
    for o in new:
        if o.type=='MESH':o.data.transform(o.matrix_world.copy());ms.append((o.data,o.name))
    for o in new:bpy.data.objects.remove(o)
    print(a,[(q,[round(float(v),2) for v in np.ptp(np.array([p.co[:] for p in m.vertices]),0)]) for m,q in ms]);return ms
def place(ms,x,z,y,s=1,rz=0,pick=None):
    ms=[m for m,q in ms if pick is None or pick in q];c=np.concatenate([np.array([p.co[:] for p in m.vertices]) for m in ms]);lo,hi=c.min(0),c.max(0);off=Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))
    for m in ms:o=bpy.data.objects.new('a',m);col.objects.link(o);o.matrix_world=Matrix.Translation((x,-z,y))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(s,4)@off;reg(o,z,.456,x)
def abo(a,px=2048,sat=1,val=1):
    # Amazon Berkeley Objects, CC BY 4.0
    b4=set(bpy.data.objects);im=set(bpy.data.images);bpy.ops.import_scene.gltf(filepath=f'{D}abo/g/{a}.glb');new=[o for o in bpy.data.objects if o not in b4];ms=[]
    for i in set(bpy.data.images)-im:
        if max(i.size)>px:k=px/max(i.size);i.scale(int(i.size[0]*k),int(i.size[1]*k));i.pack()
    for o in new:
        if o.type=='MESH':o.data.transform(o.matrix_world.copy());ms.append((o.data,o.name))
    for o in new:bpy.data.objects.remove(o)
    if sat!=1 or val!=1:tone({m for d,_ in ms for m in d.materials},sat,val)
    return ms
f0=.18
# living room
SOF=abo('B07HZ5PF5S',2048,1.25,.93);place(abo('B07HSF58DN',2048,.7,1.05),-4.75,-1.0,f0,1.12);place(SOF,-4.9,-3.0,f0,1.14)
place(abo('B075ZDWPHC'),-4.7,-1.2,f0,1);place(abo('B082QDSXMN'),-2.15,-2.5,f0,1,-1.15);place(abo('B0824FB7WR',1024),-3.05,-3.75,f0,1.08,.5)
v1=asset('ceramic_vase_01');v3=asset('ceramic_vase_03');va=asset('antique_ceramic_vase_01');pt=asset('potted_plant_01');p2=asset('potted_plant_02')
place(v3,3.9,-.8,f0+.93,.9);place(p2,-7.15,-4.1,f0,1.3 );place(va,-1.0,.95,f0,1.2)
bxs('kiremit',[(-4.72,-4.45,f0+.45,f0+.48,-1.2,-1.0)]);bxs('beyaz',[(-4.70,-4.47,f0+.48,f0+.505,-1.18,-1.01)])
# kitchen side: pendants and stools
for x in(1.9,2.8,3.7):cyl('pirinc',x,-.9,2.05,2.25,.14,.05);cyl('metal',x,-.9,2.25,2.9,.006)
bxs('mermer',[(1.2,4.4,f0+.88,f0+.93,-1.35,-.45)]);bxs('wood',[(1.3,4.3,f0,f0+.88,-1.25,-.6)])
st=abo('B07QFRRLG1',1024)
for x in(1.85,2.8,3.75):place(st,x,-1.72,f0,.92);place(st,x,-.1,f0,.92,3.14)
# bedrooms upstairs
f1=3.24
place(abo('B07HSL882C',1024),5.4,-1.75,f1,.95);pil('keten',5.4,-1.05,f1+.5,1.7,.12,.8,8,3)
for x in(4.95,5.85):pil('beyaz',x,-2.4,f1+.58,.72,.2,.46,5,2.3,rx=.45)
pil('zeytin',5.4,-2.2,f1+.6,.6,.34,.15,5,2.2,rx=-.4)
for x in(4.25,6.55):bxs('wood',[(x-.22,x+.22,f1+.2,f1+.5,-2.75,-2.35)]);cyl('pirinc',x,-2.55,f1+.5,f1+.8,.02);cyl('beyaz',x,-2.55,f1+.74,f1+.98,.15,.11)
bxs('hali',[(4,6.8,f1+.0,f1+.02,-1.7,.6)])
place(SOF,1.2,-2.8,f1,.72);place(pt,2.4,-4.0,f1,1.1)
# dining under the pergola
tc_=asset('outdoor_table_chair_set_01')
bxs('wood',[(-7.75,-4.65,.82,.87,5.9,6.95),(-7.55,-7.45,.1,.82,6.05,6.15),(-7.55,-7.45,.1,.82,6.7,6.8),(-4.95,-4.85,.1,.82,6.05,6.15),(-4.95,-4.85,.1,.82,6.7,6.8)])
CHA=[q for q in tc_ if 'chair' in q[1].lower()]
print('chairs',[q[1] for q in CHA])
for i in range(4):
    x=-7.3+.74*i
    for z,a in((5.62,math.pi),(7.22,0)):
        if CHA:place(CHA[:1],x,z,.1,1,a+R.uniform(-.08,.08))
    for z in(6.12,6.73):cyl('beyaz',x,z,.87,.885,.135);cyl('mermer',x+.21,z,.87,.97,.03,.035)
place(va,-6.2,6.42,.87,.8)
# loungers: walnut frame, thick mattress, towel; two parasols
for z in(-9.4,-7.4,-5.2):
    bxs('wood',[(-10.05,-8.15,.26,.33,z-.38,z+.38)]+[(x,x+.07,.1,.26,z+e,z+e+.07) for x in(-9.95,-8.35) for e in(-.36,.29)])
    pil('beyaz',-9.35,z,.33,1.35,.15,.72,9,4);o=pil('beyaz',-8.42,z,.42,.68,.15,.72,9,4);o.rotation_euler=(0,-.5,0);o.location.z=.55;pil('keten',-9.75,z,.46,.2,.12,.5,3,2.4)
for z in(-8.4,):
    cyl('wood',-8.75,z,.1,2.75,.03);cyl('metal',-8.75,z,.1,.17,.3);cyl('beyaz',-8.75,z,2.25,2.8,1.5,.03,8)
    cyl('beyaz',-8.75,z,2.1,2.25,1.5,1.5,8)
# pots with olive and lavender
pc=asset('planter_pot_clay')
OLV=ol[-1]
for x,z,h in((-8.75,4.0,1.9),(.0,5.25,1.6),(2.15,5.2,1.5),(9.0,5.3,1.7)):
    place(pc,x,z,.1,.62/max(1e-3,float(np.ptp(np.array([p.co[2] for m,_ in pc for p in m.vertices])))),R.uniform(0,6))
    o=bpy.data.objects.new('i',OLV[0]);col.objects.link(o);k=h/OLV[1];o.location=(x,-z,.42);o.scale=(k,)*3;o.rotation_euler=(0,0,R.uniform(0,6));reg(o,z,.462,x)
ln=asset('wooden_lantern_01')
for x,z in((-9.4,-10.9),(-9.1,-11.2),(-3.0,8.75),(1.05-1.0,8.9)):place(ln,x,z,.1,1)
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
