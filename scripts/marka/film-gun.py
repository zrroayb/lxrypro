# scroll film. python film.py outdir w h spp cam first last step total
import sys,os,time
D='/tmp/claude-0/s/061202524305/scratchpad/'
outd,W,Hh,spp,view,f0_,f1_,st_,TOT=sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5],*map(int,sys.argv[6:10])
only=sys.argv[10] if len(sys.argv)>10 else ''
sys.argv=['x','x',str(W),str(Hh),str(spp),'dusk']   # dusk: evening lamps are created, switched by time
src=open(D+'scene.py').read()
head,rest=src.split("# boxes: x,y,z(three)",1);rest="# boxes"+rest
body,tail=rest.split("# ---- sky, sun, camera",1)
exec(head)
ANIM=[];PUT=[];CUR=[];VEG={};LAMPS=[];HZ=[]
FQ=(((0,2,3,1),2),((4,5,7,6),2),((0,1,5,4),1),((2,6,7,3),1),((0,4,6,2),0),((1,3,7,5),0))
def a_boxes(name,L,mt,jitter=False,when=None):
    if not L:return
    B=np.array([b[:6] for b in L],float);n=len(L);LV=[];A1=[];A2=[];off=[];C=[];F=[]
    for k,b in enumerate(L):
        w,h,d=b[3:6];du,dv=(R.random()*7,R.random()*7) if jitter else (0,0);dim=(w,d,h)
        for q,ax in FQ:
            F.append([8*k+i for i in q])
            a,c=((0,1),(0,2),(1,2))[{2:0,1:1,0:2}[ax]]
            if jitter:
                m=max(range(3),key=lambda e:dim[e]);r=[e for e in range(3) if e!=m and e!=ax]
                a,c=(m,r[0]) if ax!=m else ((m+1)%3,(m+2)%3)
            for i in q:LV.append(8*k+i);A1.append(a);A2.append(c);off.append((du,dv));C.append((*b[6:9],1))
    o=mesh_(name,np.zeros((8*n,3)).tolist(),F,mt,np.zeros((len(LV),2)),C);o.visible_shadow=mt.name!='line'
    ANIM.append(dict(o=o,B=B,LV=np.array(LV),A1=np.array(A1),A2=np.array(A2),off=np.array(off),when=np.array([(when or timing)(name,mt.name,*b[:6]) for b in L],float),name=name,mat=mt.name));return o
mesh_=None
# ---- timing: mode, start, end, dx, dz.  1 grows up, 2 grows along its length, 3 slides in, 4 opens in plan
def timing(name,m,x,y,z,w,h,d):
    house=name.startswith('buildHouse');cx,cz=x+w/2,z+d/2
    lin=lambda a,b,H0=-.1,H1=6.5:(1,a+(b-a)*max(0,(y-H0)/(H1-H0)),a+(b-a)*max(.02,min(1,(y+h-H0)/(H1-H0))),0,0)
    if name=='shell':return (1,.215,.25,0,0)
    if name.startswith('pic'):return (1,.455,.475,0,0)
    if house:
        if m=='panel':return (4,.36,.38,0,0) if h<.4 and w>5 and d>4 else lin(.315,.405)
        if m=='masonry':return lin(.345,.43)
        if m in('metal','glass'):
            s=(-1,0) if x<-7.5 else (1,0) if x+w>7.5 else (0,1) if cz>1 else (0,-1) if cz<-4 else (-1,0)
            a=.41+.012*(y>3)+(.006 if m=='glass' else 0);return (3,a,a+.03,s[0]*3,s[1]*3)
        if m=='wood':a=.425+.02*(x+10)/18+(.012 if y>2.7 else 0);return (2,a,a+.02,0,0)
        if m=='room' or m in('fayans','parke'):a=.445+.02*((x+10)/18);return (1,a,a+.02,0,0)
        if m=='stone':return (1,.29,.305,0,0)
    if name.startswith('buildHousefloor'):return (4,.44,.455,0,0)
    if m=='tiles':a=.425+.055*min(1,math.hypot(cx+2,cz)/20);return (4,a,a+.012,0,0)
    if m=='masonry':return (1,.36,.44,0,0)
    if m=='duvar':return (1,.36,.44,0,0)
    if m=='stone':return (2,.45,.47,0,0)
    if m=='dug':return (1,.43,.45,0,0)
    return (0,0,0,0,0)
def smooth(a,b,t):
    v=np.clip((t-a)/np.maximum(b-a,1e-6),0,1);return v*v*(3-2*v)
b2=body.split("def slope(x,z):",1)
ns_mesh=b2[0]
# take mesh users as they are, but every box goes through the animated version
exec("def _dummy():pass")
code=body
i=code.index("# boxes") if "# boxes" in code[:20] else 0
j0=code.index("def boxes(");j1=code.index("FLO=[];FLU=[]")
code=code[:j0]+"mesh_=mesh;boxes=a_boxes\n"+code[j1:]
code=code.replace("lambda x,z:(x>-17.6)&(x<-9.8)&(z>-12.9)&(z<4.2)","lambda x,z:(x>-17.6)&(x<9.2)&(z>-12.9)&(z<5.6)")
code=code.replace("def put(me,","def put_(me,").replace("def tone(","def put(me,x,z,y,s,rz=None,tilt=0):\n    o=put_(me,x,z,y,s,rz,tilt);PUT.append((o,x,z,y,s));return o\ndef tone(",1)
code=code.replace("return mesh('curtain'","return cur('curtain'").replace("def curtain(","def cur(*a,**k):\n    o=mesh(*a,**k);CUR.append(o);return o\ndef curtain(",1)
code=code.replace("e.inputs[1].default_value=.5 if cam!='dusk' else .2","HZ.append(e)")
code=code.replace("o=bpy.data.objects.new('l',L);","LAMPS.append((L,p));o=bpy.data.objects.new('l',L);")
code=code.replace("mesh('water'","WAT=mesh('water'").replace("    mesh(name,V,F,m,colr=C)\nvine","    VEG[name]=(mesh(name,V,F,m,colr=C),np.array(V,float))\nvine")
code=code.replace(";place(abo('B0824FB7WR',1024),-3.05,-3.75,f0,1.08,.5)","")   # floor lamp: stood between the camera and the picture
exec(code)
# ---- block work under the plaster
def plaster(m):
    n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket
    q=n.new('ShaderNodeTexImage');q.image=img(f'{A}concrete_block_wall/2k/concrete_block_wall_diff_2k.jpg');uv=n.new('ShaderNodeUVMap');uv.uv_map='UVMap';mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.42,)*3;l.new(uv.outputs[0],mp.inputs[0]);l.new(mp.outputs[0],q.inputs[0])
    h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.5;h.inputs['Value'].default_value=7.5;l.new(q.outputs[0],h.inputs['Color'])
    g=n.new('ShaderNodeNewGeometry');s=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Position'],s.inputs[0]);ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=1.4;l.new(g.outputs['Position'],ns.inputs['Vector'])
    k=n.new('ShaderNodeValue');ad=n.new('ShaderNodeMath');ad.operation='ADD';l.new(s.outputs[2],ad.inputs[0]);l.new(ns.outputs[0],ad.inputs[1]);lt=n.new('ShaderNodeMath');lt.operation='LESS_THAN';l.new(ad.outputs[0],lt.inputs[0]);l.new(k.outputs[0],lt.inputs[1])
    x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(lt.outputs[0],x.inputs[0]);l.new(h.outputs[0],x.inputs[6]);l.new(src,x.inputs[7]);l.new(x.outputs[2],b.inputs['Base Color']);return k
LINE=plaster(M['panel'])
def swap(m,tex,size,gain,sock):
    """second surface mixed in; returns the factor socket"""
    n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket
    q=n.new('ShaderNodeTexImage');q.image=img(f'{A}{tex}/2k/{tex}_diff_2k.jpg');uv=n.new('ShaderNodeUVMap');uv.uv_map='UVMap';mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/size,)*3;l.new(uv.outputs[0],mp.inputs[0]);l.new(mp.outputs[0],q.inputs[0])
    h=n.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=gain;l.new(q.outputs[0],h.inputs['Color'])
    x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(h.outputs[0],x.inputs[6]);l.new(src,x.inputs[7]);l.new(x.outputs[2],b.inputs['Base Color'])
    if sock:l.new(sock(n,l),x.inputs[0])
    return x
RAWPOOL=swap(bpy.data.materials['mosaic'],'concrete_wall_008',2.6,1.5,None)
for q_ in bpy.data.materials['mosaic'].node_tree.nodes:
    if q_.type=='HUE_SAT' and abs(q_.inputs['Value'].default_value-1.5)<.01:q_.inputs['Saturation'].default_value=.15
M['concrete']=mat('concrete','concrete_wall_008',2.6,(.5,.49,.47),bump=.8,mixc=.25,gain=1.25)
M['ply']=mat('ply','raw_plank_wall',1.6,(.55,.38,.2),bump=.5,mixc=.3)
M['steel']=mat('steel',None,1,(.32,.12,.06),.7,bevel=0);M['prop']=mat('prop',None,1,(.55,.13,.06),.5,bevel=0);M['scaf']=mat('scaf',None,1,(.42,.43,.44),.35,bevel=0,metal=.8)
def em(name,c,s):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;m.node_tree.links.new(e.outputs[0],n['Material Output'].inputs[0]);return m
RED=(.68,.034,.012)
M['line']=em('line',RED,1.3);M['cap']=mat('cap',None,1,(.03,.032,.034),.8,bevel=0)
# concrete frame
O=(1,1,1);G=(-8,8,-5,4.5);U_=(-.6,8,-5,3.6);CB=[];CW=[]
def cb(x0,x1,y0,y1,z0,z1,mode,a,b):CB.append([x0,y0,z0,x1-x0,y1-y0,z1-z0,*O]);CW.append((mode,a,b,0,0))
OUTB=[];OW=[];MT={}
def add(m,x0,x1,y0,y1,z0,z1,mode,a,b,c=9,e=10):MT.setdefault(m,[]).append(([x0,y0,z0,x1-x0,y1-y0,z1-z0,*O],(mode,a,b,0,0,c,e)))
for x in np.arange(-8.3,8.4,.3):add('steel',x,x+.02,-1.02,-1.0,-5.3,4.8,2,.125+.0012*(x+8),.145+.0012*(x+8))
for z in np.arange(-5.2,4.8,.3):add('steel',-8.4,8.4,-1.0,-.98,z,z+.02,2,.135+.001*(z+5),.155+.001*(z+5))
add('concrete',-8.5,8.5,-1.12,-.8,-5.4,4.9,1,.168,.185)
for x,z in((-7.8,-4.4),(-7.8,3.5),(-7.6,4.3),(-2.75,4.3),(-1.4,-4.82),(-.22,1.0),(-.22,-2.2),(2.4,4.3),(5.05,4.3),(7.8,4.3),(.55,-4.82),(7.55,-4.82),(7.8,-.4)):
    r=(x+8)/16*.012
    for dx in(-.09,.09):
        for dz in(-.09,.09):add('steel',x+dx-.01,x+dx+.01,-.8,1.1,z+dz-.01,z+dz+.01,1,.178,.188,.30,.31)
    add('concrete',x-.15,x+.15,-.8,2.9,z-.15,z+.15,1,.19+r,.21+r)
for x,z in((-.4,-4.8),(-.4,1.7),(-.4,3.4),(3.5,3.4),(7.8,3.4),(7.8,-.6),(7.55,-4.8)):
    r=(x+8)/16*.012;add('concrete',x-.15,x+.15,3.2,5.95,z-.15,z+.15,1,.25+r,.268+r)
def deck(x0,x1,z0,z1,y,a,out):
    for x in np.arange(x0+.6,x1,1.3):
        for z in np.arange(z0+.6,z1,1.3):add('prop',x-.03,x+.03,y-3.0,y-.09,z-.03,z+.03,1,a,a+.012,out,out+.012)
    for z in np.arange(z0+.6,z1,1.3):add('ply',x0,x1,y-.11,y-.03,z-.04,z+.04,2,a+.006,a+.018,out,out+.012)
    add('ply',x0-.15,x1+.15,y-.03,y-.005,z0-.15,z1+.15,4,a+.012,a+.024,out,out+.012)
deck(-7.9,7.9,-4.9,4.4,2.93,.205,.272);add('concrete',-7.97,7.97,2.93,3.18,-4.97,4.47,4,.23,.25)
deck(-.5,7.9,-4.9,3.5,5.98,.262,.312);add('concrete',-.57,7.97,5.98,6.2,-4.97,3.57,4,.284,.302)
# ground floor slab closes the pit
add('concrete',-7.99,7.99,-.12,.1,-4.99,4.49,4,.187,.197)
add('concrete',-8.0,8.0,-.8,-.02,4.3,4.53,1,.187,.197);add('concrete',7.8,8.03,-.8,-.02,-5,4.53,1,.187,.197)
# scaffolding on the two visible sides
def scaf(pts,tops):
    for (x,z),top in zip(pts,tops):add('scaf',x-.024,x+.024,-.35,top,z-.024,z+.024,1,.31,.325,.413,.425)
for x in np.arange(-8.8,9.3,2.25):
    for z in(5.35,6.15):add('scaf',x-.024,x+.024,-.35,5.2 if x<-1 else 7.3,z-.024,z+.024,1,.308,.322,.413,.425)
for y in(1.75,3.65,5.55):
    x0=-8.8 if y<4 else -.6
    add('ply',x0,9.1,y,y+.04,5.38,6.12,2,.318,.33,.41,.42)
    for z in(5.33,6.17):add('scaf',x0,9.1,y+1,y+1.045,z-.02,z+.02,2,.318,.33,.41,.42)
for z in np.arange(-5.2,6.2,2.2):
    for x in(-9.6,-8.8):add('scaf',x-.024,x+.024,-.35,5.2,z-.024,z+.024,1,.308,.322,.413,.425)
for y in(1.75,3.65):
    add('ply',-9.57,-8.83,y,y+.04,-5.2,6.1,2,.318,.33,.41,.42);add('scaf',-9.62,-9.58,y+1,y+1.045,-5.2,6.1,2,.318,.33,.41,.42)
# the drawing: red edges in the air
def wire(x0,x1,y0,y1,z0,z1,a,out,t=.028):
    for y in(y0,y1):
        for z in(z0,z1):add('line',x0,x1,y-t/2,y+t/2,z-t/2,z+t/2,2,a,a+.03,*out)
        for x in(x0,x1):add('line',x-t/2,x+t/2,y-t/2,y+t/2,z0,z1,2,a+.008,a+.038,*out)
    for x in(x0,x1):
        for z in(z0,z1):add('line',x-t/2,x+t/2,y0,y1,z-t/2,z+t/2,1,a+.016,a+.044,*out)
wire(-8,8,-.2,3.9,-5,4.5,.004,(.235,.25));wire(-.6,8,3.2,6.5,-5,3.6,.02,(.285,.3));wire(-2.5,-.6,-.2,6.25,1.4,5.1,.03,(.33,.35))
wire(-16.6,-10.8,-1.4,.03,-12.4,3.2,.014,(.2,.215));wire(-9.6,-2.7,-.2,3.0,4.5,8.3,.034,(.40,.42))
for x0,x1,y0,y1 in((-7.1,-3.1,.15,2.6),(.4,1.7,.15,2.55),(3.2,4.1,.7,2.45),(6,6.9,.7,2.45)):wire(x0,x1,y0,y1,4.5,4.5,.045,(.31,.33),.016)
wire(-8,-8,.15,2.6,-3.6,2.8,.045,(.31,.33),.016)
for m,L in MT.items():
    a_boxes('x'+m,[q[0] for q in L],M[m],m in('ply','concrete'),when=None if 0 else (lambda it:(lambda *a:next(it)))(iter([q[1][:5] for q in L])));ANIM[-1]['out']=np.array([q[1][5:] for q in L],float)
# gallery: three pictures on the wall behind the living room
PIC=[(-3.55,'villa-1'),(-1.6,'site-1'),(.35,'tas-1')];PW,PH,PY=1.62,1.12,1.62
boxes('pic',[[-.53,PY-PH/2-.03,z-PW/2-.03,.03,PH+.06,PW+.06,1,1,1] for z,_ in PIC],M['metal'])
PO=[]
for z,f in PIC:
    im=img(f'{D}gal/{f}.jpg');ar=im.size[0]/im.size[1];w=PW/PH
    if ar>w:v0,v1=0,1;u0=(1-w/ar)*.5;u1=1-u0
    else:u0,u1=0,1;v0=(1-ar/w)*.45;v1=v0+ar/w
    m=bpy.data.materials.new('p');m.use_nodes=True;n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=im;b=n['Principled BSDF'];m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.6
    PO.append(mesh('p',[(-.535,-z+PW/2,PY-PH/2),(-.535,-z-PW/2,PY-PH/2),(-.535,-z-PW/2,PY+PH/2),(-.535,-z+PW/2,PY+PH/2)],[(0,1,2,3)],m,[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]))
# ---- the living room: walnut wall under the pictures, brass picture lights, light hidden in the ceiling, long low console
M['cevizduvar']=mat('cevizduvar','my:ceviz',2.6,(.2,.118,.066),.42,bump=.18,mixc=.3,gain=1.35,hue=.85)
M['tavan']=mat('tavan',None,1,(.74,.69,.62),.9);M['bronz']=mat('bronz',None,1,(.045,.032,.022),.42,bevel=.003,metal=.4)
M['traverten']=mat('traverten','my:zemin',1.1,(.6,.52,.42),.4,bump=.15,mixc=.45,hue=.6)
WX=-.522;zs=np.linspace(-4.86,1.36,8)
boxes('picduvar',[[WX,.15,a_+.004,.022,2.75,b_-a_-.008,1,1,1] for a_,b_ in zip(zs[:-1],zs[1:])],M['cevizduvar'],True)
boxes('picara',[[WX+.008,.15,-4.9,.012,2.75,6.28,1,1,1]],M['bronz'])
for a in ANIM:
    if a['name']=='pic':a['B'][:,0]-=.024
for o in PO:
    for v in o.data.vertices:v.co.x-=.024
boxes('pictavan',[[-7.0,2.79,-4.35,6.2,.05,8.2,1,1,1]],M['tavan'])       # ceiling raft; the light sits on its edge
boxes('pickonsol',[[-.97,.36,-4.3,.45,.17,5.2,1,1,1]],M['bronz']);boxes('pickonsol2',[[-.985,.53,-4.315,.465,.028,5.23,1,1,1]],M['traverten'])
boxes('pickitap',[[-.86,.558,-2.62,.22,.028,.3,1,1,1],[-.85,.586,-2.6,.2,.024,.26,1,1,1]],M['tavan'])
place(asset('ceramic_vase_01'),-.76,.42,.558,1.0);cyl('traverten',-.76,-1.0,.558,.61,.07,.15);cyl('traverten',-.76,.12,.558,.70,.055,.075)
for a in [q for q in bpy.data.objects if q.type=='MESH' and q.data and abs(q.location.x+1.0)<.02 and abs(q.location.y+.95)<.02]:a.scale=(1e-4,)*3   # the blue vase goes
sw=[o for o in bpy.data.objects if o.type=='LIGHT' and o.data.name.startswith('l') and o.location.z>2.8 and o.location.z<2.9 and o.location.x<-3]
for o in sw:o.location.z=2.77;o.data.size=.16;o.visible_glossy=False;o.visible_camera=False
for i,(L,p) in enumerate(LAMPS[:3]):LAMPS[i]=(L,23)
# travertine over the inner faces of the stone core, in tall slabs
M['levha']=mat('levha','my:zemin',2.2,(.5,.43,.345),.5,bump=.12,mixc=.5,hue=.6)
for a in ANIM:
    if a['mat']=='masonry' and a['name'].startswith('buildHouse'):
        for b in a['B']:
            if b[0]<-.3 and b[0]+b[3]>-3 and b[2]<4.4 and b[1]<2.5:print('KARE tas',[round(float(q),2) for q in b],flush=True)
zz=np.linspace(1.365,4.35,4)
boxes('piclevha',[[-2.56,.15,a_+.002,.03,2.66,b_-a_-.004,1,1,1] for a_,b_ in zip(zz[:-1],zz[1:])]+[[a_+.002,.15,1.365,b_-a_-.004,2.66,.03,1,1,1] for a_,b_ in((-2.56,-1.54),(-1.54,-.53))],M['levha'],True)
def serit(x,z,y,p,sx,sy,rot=(0,0,0),c=(1,.66,.36)):
    o=lamp(x,z,y,p,sx,c);o.data.shape='RECTANGLE';o.data.size_y=sy;o.rotation_euler=rot;o.visible_camera=False;o.visible_glossy=False;return o
serit(-.68,-1.75,2.86,46,.05,6.0,(0,math.radians(-12),0))                      # grazes the walnut
serit(-7.12,-.25,2.86,16,.05,7.6);serit(-3.9,3.95,2.86,16,6,.05)
serit(-.76,-1.7,.35,9,.3,5.0)                                                    # under the console
for z,_ in PIC:
    y=PY+PH/2+.13;cyl('pirinc',-.79,z,y,y+.001,.001)
    b_=[[-.80,y-.012,z-.33,.024,.024,.66,1,1,1],[-.79,y-.005,z-.01,.265,.01,.02,1,1,1],[-.535,y-.05,z-.035,.012,.1,.07,1,1,1]];boxes('picisik%g'%z,b_,M['pirinc'])
    serit(-.786,z,y-.016,3.4,.03,.6,(0,math.radians(-30),0),(1,.76,.5))
# excavation: one height field that sinks
px,pz=np.meshgrid(np.round(np.arange(-18.4,10.01,.2),3),np.round(np.arange(-13.6,6.41,.2),3));base=slope(px,pz)+.05*noise(px*.6,pz*.6,3,4)-.003
n_=px.shape[1];ii=np.arange((px.shape[0]-1)*n_).reshape(-1,n_)[:,:-1].ravel();PF=np.stack([ii,ii+n_,ii+n_+1,ii+1],-1)
dugm=mat('dugm','dry_ground_rocks',1.8,(.36,.25,.15),bump=1.4,mixc=.25,gain=1.2,bevel=0)
soilq=swap(dugm,'rocky_trail',3.2,1.35,None);n=dugm.node_tree.nodes;l=dugm.node_tree.links
at=n.new('ShaderNodeAttribute');at.attribute_name='Dig';l.new(at.outputs['Fac'],soilq.inputs[0])
h2_=next(q for q in n if q.type=='HUE_SAT' and abs(q.inputs['Value'].default_value-1.35)<.01);xx=n.new('ShaderNodeMix');xx.data_type='RGBA';xx.inputs[0].default_value=.35;l.new(h2_.outputs[0],xx.inputs[6]);xx.inputs[7].default_value=(.42,.33,.2,1);l.new(xx.outputs[2],soilq.inputs[6])
PV=np.stack([px,-pz,base],-1).reshape(-1,3);PIT=mesh('pit',PV.tolist(),PF.tolist(),dugm,PV[PF.ravel()][:,:2],smooth=True);DIG=PIT.data.attributes.new('Dig','FLOAT','POINT');PIT.data.materials.append(soil)
box_=lambda x0,x1,z0,z1,s:np.clip(np.minimum(np.minimum(px-x0,x1-px),np.minimum(pz-z0,z1-pz))/s,0,1)
h1=box_(-9.1,9.0,-6.0,5.45,.55);h2=box_(-17.3,-10.05,-12.95,3.9,.45);rg=.09*noise(px*1.7,pz*1.7,9,5)
# cap mesh for the section
NC=700;CAP=mesh('cap',np.zeros((NC*4,3)).tolist(),[(4*i,4*i+1,4*i+2,4*i+3) for i in range(NC)],M['cap'])
# ---- sky
S_=S
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;n=wd.node_tree.nodes;l=wd.node_tree.links
def sky(hd,want):
    e=n.new('ShaderNodeTexEnvironment');e.image=img(f'{A}{hd}/{hd}_2k.hdr');p=np.empty(e.image.size[0]*e.image.size[1]*4,np.float32);e.image.pixels.foreach_get(p);p=p.reshape(e.image.size[1],e.image.size[0],4)[...,:3].sum(-1);ix=np.unravel_index(p.argmax(),p.shape)[1];az=(.5-(ix+.5)/p.shape[1])*360
    mp=n.new('ShaderNodeMapping');tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs[0],mp.inputs[0]);l.new(mp.outputs[0],e.inputs[0]);return e,mp,az
e1,m1,a1=sky('kloofendal_43d_clear_puresky',0);e2,m2,a2=sky('syferfontein_1d_clear_puresky',0)
mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(e1.outputs[0],mx.inputs[6]);l.new(e2.outputs[0],mx.inputs[7]);l.new(mx.outputs[2],n['Background'].inputs[0])
def pch(xs,ys,x):
    xs=np.array(xs,float);ys=np.array(ys,float);h=np.diff(xs);d=np.diff(ys)/h;m=np.zeros(len(xs));
    for i in range(1,len(xs)-1):
        if d[i-1]*d[i]>0:w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    i=int(np.clip(np.searchsorted(xs,x)-1,0,len(h)-1));t=np.clip((x-xs[i])/h[i],0,1)
    return ys[i]*(2*t**3-3*t*t+1)+h[i]*m[i]*(t**3-2*t*t+t)+ys[i+1]*(3*t*t-2*t**3)+h[i]*m[i+1]*(t**3-t*t)
# t, eye x z y, look x z y, horizontal angle, exposure
K=[(0,-30,20,4.2,-5,-3,4.0,54,.1),(.06,-29.5,19.6,4.8,-5,-3,3.6,54,.1),(.13,-23,17,8.6,-5.5,-2.4,-.1,54,.1),(.185,-19.5,18.5,8.2,-4.6,-2,.7,54,.1),(.27,-20.5,19,6.4,-4,-2,2.4,54,.1),(.36,-24.5,15.5,4.4,-4.8,-2.3,3.0,54,.1),
(.47,-25.6,14.2,3.3,-5.9,-2.6,3.05,53,.1),(.53,-25.4,14.4,3.3,-5.9,-2.6,3.05,53,.1),(.60,-9,25,4.6,-1.6,0,3.1,50,.2),(.67,-1.5,24.5,4.5,-.2,0,3.1,48,.2),(.73,-16.5,13,2.9,-6,-1.2,2.0,52,.1),(.765,-12.2,2.6,1.85,-3.5,-.6,1.62,58,.3),
(.795,-6.7,1.0,1.62,-4.7,-7,1.45,62,.95),(.825,-5.0,1.6,1.6,-4.7,-8,1.4,62,.95),(.86,-6.6,-.9,1.6,-.5,-1.55,1.55,60,.75),(.885,-6.75,-.8,1.6,-.5,-1.55,1.55,60,.7),(.91,-8.6,.45,1.62,-.5,-1.0,1.7,60,.7),(.94,-14.5,4.5,2.1,-4.5,-1.8,2.4,54,.7),(.98,-25.2,14.3,3.25,-5.9,-2.6,3.05,53,1.2),(1,-25.4,14.4,3.3,-5.9,-2.6,3.05,53,1.2)]
KT=[k[0] for k in K]
FILL=bpy.data.lights.new('fill','AREA');FILL.shape='RECTANGLE';FILL.size=5;FILL.size_y=4;FILL.color=(1,.94,.86);fo=bpy.data.objects.new('fill',FILL);col.objects.link(fo);fo.location=(-4.2,.4,2.84);fo.visible_camera=False;fo.visible_glossy=False
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);col.objects.link(co);S.camera=co;c.sensor_fit='HORIZONTAL';c.clip_end=20000;c.clip_start=.05
CK=[(0,9),(.545,9),(.605,.95),(.675,.95),(.73,9),(1,9)]
def state(t):
    cut=pch([q[0] for q in CK],[q[1] for q in CK],t);caps=[]
    for a in ANIM:
        B=a['B'].copy();w=a['when'];mode=w[:,0];p=smooth(w[:,1],w[:,2],t);pl=np.clip((t-w[:,1])/np.maximum(w[:,2]-w[:,1],1e-6),0,1);off=np.zeros((len(B),3))
        house=a['name'].startswith('buildHouse') or a['name'] in('xconcrete',)
        lin=house and a['mat'] in('panel','masonry');q=np.where(mode==0,1,pl if lin else p)
        dead=(q<=0)
        g=mode==1;B[g,4]*=q[g]
        g=mode==2;ax=B[:,3:6].argmax(1)
        for e in range(3):
            s=g&(ax==e);B[s,3+e]*=q[s]
        g=mode==4
        for e in(3,5):c0=B[g,e-3]+B[g,e]/2;B[g,e]*=q[g];B[g,e-3]=c0-B[g,e]/2
        g=mode==3;off[g,0]=w[g,3]*(1-q[g]);off[g,2]=w[g,4]*(1-q[g])
        if 'out' in a:
            o=smooth(a['out'][:,0],a['out'][:,1],t);dead|=o>=1
            if a['mat']=='line':
                for e in range(3):s=ax==e if False else (a['B'][:,3:6].argmax(1)==e);B[s,3+e]*=1-o[s]
            else:B[:,4]*=1-o
        if a['name'].startswith('buildHouse') and a['mat'] in('metal','glass'): # the pool-side door opens for the camera
            s=(B[:,0]<-7.5)&(B[:,1]<3)&(B[:,2]>=-.41)&(B[:,2]+B[:,5]<1.21);k=smooth(.725,.758,t)*(1-smooth(.935,.965,t));off[s,2]-=1.56*k;off[s,0]+=.075*min(1,k*12)
        if house and cut<8.99:
            z1=B[:,2]+B[:,5];cr=(B[:,2]<cut)&(z1>cut)&~dead
            if a['mat'] in('panel','masonry','concrete'):caps+=[B[i] for i in np.where(cr&~((B[:,5]<.6)&(B[:,3]>.9)&(B[:,4]>.9)))[0]]
            dead|=B[:,2]>=cut;B[cr,5]=cut-B[cr,2]
        if a['name']=='tiles' and cut<8.99:up=B[:,1]>1;dead|=up&(B[:,2]>=cut);k_=up&~dead&(B[:,2]+B[:,5]>cut);B[k_,5]=cut-B[k_,2]
        B[dead,3:6]=0
        X=np.stack([B[:,0],B[:,0]+B[:,3]],1);Y=np.stack([-B[:,2]-B[:,5],-B[:,2]],1);Z=np.stack([B[:,1],B[:,1]+B[:,4]],1)
        V=np.empty((len(B),8,3));
        for i in range(8):V[:,i,0]=X[:,i&1];V[:,i,1]=Y[:,(i>>1)&1];V[:,i,2]=Z[:,i>>2]
        v=V.reshape(-1,3);uv=np.stack([v[a['LV'],a['A1']],v[a['LV'],a['A2']]],1)+a['off']
        V[:,:,0]+=off[:,None,0];V[:,:,1]-=off[:,None,2]
        me=a['o'].data;key=hash(V.tobytes())
        if a.get('key')!=key:
            a['key']=key;me.vertices.foreach_set('co',V.astype(np.float32).ravel());me.uv_layers[0].data.foreach_set('uv',uv.astype(np.float32).ravel());me.update()
    cv=np.zeros((NC,4,3))
    for i,b in enumerate(caps[:NC]):cv[i]=[(b[0],-cut+-.002,b[1]),(b[0]+b[3],-cut-.002,b[1]),(b[0]+b[3],-cut-.002,b[1]+b[4]),(b[0],-cut-.002,b[1]+b[4])]
    CAP.data.vertices.foreach_set('co',cv.astype(np.float32).ravel());CAP.data.update();CAP.hide_render=not caps
    # pit
    a=np.clip((t-.062)/.05*1.6-(px+18)/28*.6,0,1);b=np.clip((t-.075)/.05*1.6-(pz+13)/20*.6,0,1)
    y=base-np.maximum((.82+rg)*h1*smooth(0,1,a),(1.32+rg)*h2*smooth(0,1,b));kb=float(smooth(.205,.25,t));oh=(px<-7.95)|(px>7.95)|(pz<-4.95)|(pz>4.45);op=(px<-16.85)|(px>-10.55)|(pz<-12.7)|(pz>3.45)
    y=np.where(op,y+(np.where(oh,-.07,-.32)-y)*kb*box_(-18.4,10.0,-13.6,6.4,1.0),y)   # back-fill up to the terrace bed
    DIG=PIT.data.attributes['Dig'];DIG.data.foreach_set('value',np.clip((base-y-.02)/.12,0,1).astype(np.float32).ravel());_g=np.clip((base-y-.02)/.12,0,1).ravel();PIT.data.polygons.foreach_set('material_index',(_g[PF].max(1)<.02).astype(np.int32));PV[:,2]=y.ravel();PIT.data.vertices.foreach_set('co',PV.astype(np.float32).ravel());PIT.data.update()
    RAWPOOL.inputs[0].default_value=float(smooth(.425,.45,t))
    WAT.location.z=-1.41*(1-smooth(.455,.5,t));WAT.hide_render=t<.455
    LINE.outputs[0].default_value=7.4*float(np.clip((t-.385)/.055,0,1))
    for o,x,z,y,s in PUT:
        if y==.3 or (abs(x-11.6)<.01 and abs(z-8.9)<.01):k=float(smooth(.46+.0009*(x+19),.49+.0009*(x+19),t));o.scale=(s*max(k,1e-4),)*3;o.hide_render=k<=0
    for o,s,x in WILD:
        k=1-float(smooth(.052+.0006*(x+24),.066+.0006*(x+24),t)) if -o.location.y<9.6 and -21<x<15 else 1;o.scale=(s*max(k,1e-4),)*3;o.hide_render=k<=0
    for o,z,ta in FUR:o.hide_render=bool(t<ta or z>cut-.25)
    PANO.location=(0,0,0);PMIX.inputs[0].default_value=float(smooth(.835,.895,t))
    for o in CUR:o.hide_render=bool(t<.46 or -o.data.vertices[0].co.y>cut)
    for o in PO:o.hide_render=t<.475
    for nme,(o,v) in VEG.items():
        nv=12 if nme=='bloom' else 4;u=v.reshape(-1,nv,3);k=smooth(0,1,np.clip((t-.455)/.045*1.5-(u[:,0,2]/6)*.5-(np.arange(len(u))%7)/7*.2,0,1))[:,None,None].copy()
        k[-u[:,0,1]>cut]=0;c0=u[:,:1];o.data.vertices.foreach_set('co',(c0+(u-c0)*k).astype(np.float32).ravel());o.data.update();o.hide_render=t<.455
    # evening
    ev=float(smooth(.835,.895,t));mx.inputs[0].default_value=ev;m1.inputs['Rotation'].default_value=(0,0,math.radians(a1-172));m2.inputs['Rotation'].default_value=(0,0,math.radians(a2+38));n['Background'].inputs[1].default_value=.75*(1-ev)+.40*ev
    for e in HZ:e.inputs[0].default_value=[.5*(1-ev)+.62*ev,.63*(1-ev)+.45*ev,.76*(1-ev)+.38*ev,1];e.inputs[1].default_value=.5*(1-ev)+.42*ev
    PEM.inputs[1].default_value=1.15*(1-ev)+1.9*ev;FILL.energy=95*float(max(smooth(.74,.785,t),.75*smooth(.575,.62,t)*(1-smooth(.68,.73,t))))*(1-float(smooth(.84,.89,t)));on=float(smooth(.845,.90,t))
    for L,p in LAMPS:L.energy=p*on*1.0;L.color=(1,.72,.46) if L.color[2]<.9 else L.color
    v=[pch(KT,[k[i] for k in K],t) for i in range(1,9)]
    ex,ez,ey,lx,lz,ly,fov,xp=v
    dx,dz=lx-ex,lz-ez;dist=math.hypot(dx,dz);pit=math.degrees(math.atan2(ly-ey,dist));sp=9*math.tanh(pit/9)
    c.angle=math.radians(fov);asp=1
    near=1.
    if view=='phone':   # outside: further back, house in the lower half (the text of a phone is at the top); blends into the rooms
        near=1-float(smooth(8,15,dist));c.angle=math.radians(fov*(.72+.08*near));out=1+.12*(1-near);ex=lx-dx*out;ez=lz-dz*out
    c.shift_y=math.tan(math.radians(sp))/(2*math.tan(c.angle/2))+.17*(1-near);c.shift_x=0
    co.location=(ex,-ez,ey);PANO.location=(ex,-ez,ey);co.rotation_euler=(math.pi/2+math.radians(pit-sp),0,math.atan2(-dx,-dz));S.view_settings.exposure=xp
import json
VA=json.loads(os.environ.get('VARYANT','{}'));_done=[]
def variant():
    """stills of the three sample projects: other camera, other finish, or a row of houses"""
    if not VA:return
    if VA.get('eye'):
        ex,ez,ey=VA['eye'];lx,lz,ly=VA['look'];dx,dz=lx-ex,lz-ez;pit=math.degrees(math.atan2(ly-ey,math.hypot(dx,dz)));sp=9*math.tanh(pit/9);c.angle=math.radians(VA.get('fov',50))
        c.shift_y=math.tan(math.radians(sp))/(2*math.tan(c.angle/2));co.location=(ex,-ez,ey);PANO.location=co.location;co.rotation_euler=(math.pi/2+math.radians(pit-sp),0,math.atan2(-dx,-dz))
    if 'q' in VA:
        ro,bg,pe=VA['q'];m2.inputs['Rotation'].default_value=(0,0,math.radians(a2+ro));n['Background'].inputs[1].default_value=bg;PEM.inputs[1].default_value=pe
    if 'ev' in VA:S.view_settings.exposure=VA['ev']
    if VA.get('kind')=='site':
        # olives and bushes of the open plot do not stand in the pools and houses of the neighbours
        for o,x,z in [(p[0],p[1],p[2]) for p in PUT]+[(w[0],w[0].location.x,-w[0].location.y) for w in WILD]:
            if -19<x<14.4 and -13<z<9.6:continue
            if any(-19.6<x-ox<15 and -14<z-oz<10.6 for ox,oz,_ in VA['copies']):o.hide_render=True
    if _done:return
    _done.append(1);k=VA.get('kind')
    if k=='tas':
        for a in ANIM:
            if a['name']=='buildHousepanel':a['o'].data.materials[0]=M['masonry']
    if k=='site':
        import bmesh   # no ground inside the pools of the neighbours
        g=bpy.data.objects['land'];b=bmesh.new();b.from_mesh(g.data);dead=[]
        for q in b.faces:
            X=[v.co.x for v in q.verts];Z=[-v.co.y for v in q.verts]
            if any(max(X)-ox>-16.85 and min(X)-ox<-10.55 and max(Z)-oz>-12.7 and min(Z)-oz<3.45 for ox,oz,_ in VA['copies']):dead.append((q,max(X)-min(X),max(Z)-min(Z)))
        print('KARE ground',len(dead),max(d[1] for d in dead),max(d[2] for d in dead),flush=True)
        bmesh.ops.delete(b,geom=[d[0] for d in dead],context='FACES');b.to_mesh(g.data);b.free()
        L=[a['o'] for a in ANIM]+[o for o,_,_ in FUR]+CUR+[v[0] for v in VEG.values()]+[WAT]+[p[0] for p in PUT if -19<p[1]<14.4 and -13<p[2]<9.6]+[o for o in list(bpy.data.objects) if o.type=='LIGHT' and any(o.data==q for q,_ in LAMPS)]   # komşuların lambaları da yanar
        for i,(ox,oz,oy) in enumerate(VA['copies']):
            for o in L:
                if o.hide_render:continue
                n_=bpy.data.objects.new('k',o.data);col.objects.link(n_);n_.matrix_world=Matrix.Translation((ox,-oz,oy))@o.matrix_basis;n_.visible_camera=o.visible_camera
                if len(o.material_slots) and 'glass' in o.data.materials[0].name:n_.visible_shadow=o.visible_shadow

# ---- the house cut into upright slices that hang in the air and come together (opening of the slice page)
DIL=[];CUTS=[-9.6,-6.25,-3.25,-.62,2.55,5.0,9.2]
def dilim(p,ax=1.85,az=.95):
    import bmesh
    if not DIL:
        src=[]
        for a in ANIM:
            nm=a['name'];o=a['o'];print('KARE ad',nm,a['mat'],len(a['B']),flush=True)
            if o.hide_render or a['mat'] in('line','scaf','prop','ply','steel','dug','duvar'):continue
            if nm.startswith('buildHouse') or nm.startswith('pic'):src.append((o,None,a['mat'] in('panel','masonry','concrete','room'),True))
            elif nm=='tiles':src.append((o,1.0,False,False))
            elif a['mat'] in('wood',):src.append((o,.12,False,False))
        for o in [q[0] for q in FUR]+CUR+PO+[v[0] for v in VEG.values()]:
            if not o.hide_render:src.append((o,None,False,None))
        for k in range(6):
            e=bpy.data.objects.new(f'dil{k}',None);col.objects.link(e);DIL.append(e)
        dg=bpy.context.evaluated_depsgraph_get()
        for o,low,fill,whole in src:
            if o.type!='MESH' or not len(o.data.vertices):continue
            dg.update() if hasattr(dg,'update') else None
            M_=o.matrix_basis.copy();vv=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',vv);vv=vv.reshape(-1,3);W_=np.array(M_);w=vv@W_[:3,:3].T+W_[:3,3]
            if whole is None and not(-8.1<w[:,0].mean()<8.1 and -4.7<w[:,1].mean()<5.1) and o not in [v[0] for v in VEG.values()]:continue
            USED.append(o);part=low is not None
            for k in range(6):
                a,b=CUTS[k],CUTS[k+1]
                if w[:,0].max()<=a or w[:,0].min()>=b:continue
                bm=bmesh.new();bm.from_mesh(o.data);bm.transform(M_)
                if part:   # terrace, garden: only what belongs to the house goes along
                    dead=[f for f in bm.faces if min(v.co.z for v in f.verts)<low or f.calc_center_median().x<-9.6 or f.calc_center_median().x>9.2 or f.calc_center_median().y<-8.8 or f.calc_center_median().y>5.6]
                    bmesh.ops.delete(bm,geom=dead,context='FACES')
                cap=len(o.data.materials)
                for x,sg in((a,-1),(b,1)):
                    r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(x,0,0),plane_no=(sg,0,0),clear_outer=True,dist=1e-5)
                    if fill:
                        ed=[g for g in r['geom_cut'] if isinstance(g,bmesh.types.BMEdge)]
                        if ed:
                            f=bmesh.ops.edgenet_fill(bm,edges=ed)
                            for q in f['faces']:q.material_index=cap
                if len(bm.faces):
                    me=bpy.data.meshes.new('d');
                    for m in o.data.materials:me.materials.append(m)
                    if fill:me.materials.append(M['cap'])
                    bm.to_mesh(me);n_=bpy.data.objects.new('d',me);col.objects.link(n_);n_.parent=DIL[k];n_.visible_shadow=o.visible_shadow
                bm.free()
        DSRC.extend((a['o'],None) for a in ANIM if a['name']=='xconcrete')
        DSRC.extend((o,low) for o,low,_,wh in src if not(wh is None and o not in USED))
        # what stays on the ground of the partly taken meshes
        for o,low,_,_ in src:
            if low is None:continue
            bm=bmesh.new();bm.from_mesh(o.data);bm.transform(o.matrix_basis)
            dead=[f for f in bm.faces if not(min(v.co.z for v in f.verts)<low or f.calc_center_median().x<-9.6 or f.calc_center_median().x>9.2 or f.calc_center_median().y<-8.8 or f.calc_center_median().y>5.6)]
            bmesh.ops.delete(bm,geom=dead,context='FACES');me=bpy.data.meshes.new('k');[me.materials.append(m) for m in o.data.materials];bm.to_mesh(me);bm.free();n_=bpy.data.objects.new('k',me);col.objects.link(n_)
    for o,_ in DSRC:o.hide_render=True
    for k,e in enumerate(DIL):
        q=1-float(smooth(.09*k,.55+.09*k,p));e.location=((k-1.7)*ax*q,0,(.55+az*k)*q)
DSRC=[];USED=[]
SKY=[]
AYI=[]
def gun(h):
    """time of day, 0 sunrise .. 1 night: a physical sky lights the house, the bay photo and the lamps follow"""
    if not SKY:
        q=n.new('ShaderNodeTexSky')
        for ty in('MULTIPLE_SCATTERING','NISHITA'):
            try:q.sky_type=ty;break
            except TypeError:pass
        q.sun_disc=True;q.sun_size=math.radians(1.1);l.new(q.outputs[0],n['Background'].inputs[0]);SKY.append(q)
        for a,b in(('air_density',1.1),('aerosol_density',1.4),('dust_density',1.4)):
            if hasattr(q,a):setattr(q,a,b)
    for a in ANIM:
        if a['name']=='xline':a['o'].hide_render=bool(VA.get('cizgisiz'))
    q=SKY[0];u=min(max(h,0)/.86,1);el=47*math.sin(math.pi*u)*(1-.12*u) if 0<u<1 else 0
    down=max(-h/.14,(h-.86)/.14,0)          # how deep the night is, morning or evening
    el=max(el,1.2)-7*down;az=VA.get('az0',95)+VA.get('daz',232)*u
    q.sun_elevation=math.radians(el);q.sun_rotation=math.radians(az)
    lo=1-float(smooth(3,26,el));ni=float(smooth(0,1,min(1,down)))
    ev=float(smooth(.66,.90,h)) if h>.4 else 1-float(smooth(-.03,.13,h))
    n['Background'].inputs[1].default_value=.11*(1+.9*lo)*(1+1.8*ni)
    S.view_settings.exposure=-.72+.9*lo+.42*ni+VA.get('evek',0)   # evek: içeri girince göz karanlığa alışır
    PMIX.inputs[0].default_value=ev;PEM.inputs[1].default_value=(1.05-.3*lo)*(1-ev)+(1.4-.55*ni)*ev
    for e in HZ:e.inputs[0].default_value=[.5+.14*lo,.6-.12*lo,.74-.34*lo,1];e.inputs[1].default_value=.42-.2*lo-.1*ni
    on=float(smooth(.78,.93,h)) if h>.4 else 1-float(smooth(-.02,.08,h));FILL.energy=0
    for L,p in LAMPS:L.energy=p*on*VA.get('lamba',1)   # inşaat filmi: ışık, ev yükseldikçe açılır
    if VA.get('ay'):      # gece hâli: yandan gelen soğuk ay ışığı
        if not AYI:
            l_=bpy.data.lights.new('ay','SUN');l_.color=(.46,.63,1);l_.angle=math.radians(1.2);AYI.append(l_);o=bpy.data.objects.new('ay',l_);col.objects.link(o);o.rotation_euler=(math.radians(52),0,math.radians(VA.get('ayaz',-62)))
        AYI[0].energy=VA['ay']
    elif AYI:AYI[0].energy=0      # geceden sonra çizilen gündüz karesine ay ışığı kalmasın
S.render.engine='CYCLES';C_=S.cycles;C_.samples=spp;C_.use_adaptive_sampling=True;C_.adaptive_threshold=.06 if spp<20 else .04 if spp<30 else .03;C_.use_denoising=True;C_.denoiser='OPENIMAGEDENOISE';C_.max_bounces=6;C_.transparent_max_bounces=40;C_.sample_clamp_indirect=5;C_.caustics_reflective=False;C_.caustics_refractive=False;S.render.use_persistent_data=True;C_.seed=7
S.render.resolution_x=W;S.render.resolution_y=Hh;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=92
os.makedirs(outd,exist_ok=True)
_son=[None]
def kur(sh):
    """bir çekimin sahnesi; aynı f için ev yeniden örülmez"""
    if _son[0]!=sh['f'] or VA.get('look_dir') is not None:state(sh['f']/(TOT-1));_son[0]=sh['f']
    variant();('h' in sh and gun(sh['h']))
    if 'dil' in sh:
        dilim(sh['dil'],*sh.get('ara',(1.85,.95)));LINE.outputs[0].default_value=99   # havadaki dilimlerin sıvası tamamdır
def cek(shots,ns):
    for sh in shots:
        p=f"{outd}/{sh['name']}.jpg"
        if os.path.exists(p):continue
        VA.clear();VA.update(ns);VA.update(sh)
        S.render.use_motion_blur='iz' in sh
        if 'iz' in sh:      # iz: örtücü açılırken ve kapanırken göz, bakış, dilim; aradaki hareket resme yumuşak iz bırakır
            ob=[co,PANO]+DIL;[o.animation_data_clear() for o in ob];c.animation_data_clear();S.render.motion_blur_shutter=1;S.render.motion_blur_position='CENTER'
            for fr_,a in zip((1,2),sh['iz']):
                VA.update(a);kur({**sh,**a})
                for o in [co,PANO]+DIL:o.keyframe_insert('location',frame=fr_);o.keyframe_insert('rotation_euler',frame=fr_)
                c.keyframe_insert('shift_y',frame=fr_)
            S.frame_set(1,subframe=.5)
        else:kur(sh)
        if sh.get('py'):exec(sh['py'],globals())
        S.render.resolution_x,S.render.resolution_y=sh.get('res',(W,Hh));t0=time.time();S.render.filepath=p;bpy.ops.render.render(write_still=True);print('KARE',sh['name'],round(time.time()-t0,1),flush=True)
if VA.get('shots'):
    ns={k:v for k,v in VA.items() if k!='shots'};cek(VA['shots'],ns)
    q_=os.environ.get('BEKLE');m_=0          # BEKLE=dosya: sahne açık kalır, dosya değiştikçe yeni listeyi çizer; "dur" yazınca kapanır
    while q_:
        if os.path.exists(q_) and os.path.getmtime(q_)!=m_:
            m_=os.path.getmtime(q_);y_=open(q_).read()
            if y_.strip()=='dur':break
            try:C_.samples=json.loads(y_).get('spp',spp);cek(json.loads(y_)['shots'],{})
            except Exception as e_:print('KARE hata error',repr(e_),flush=True)
            print('KARE bitti',flush=True)
        time.sleep(1)
    sys.exit()
fr=[int(q) for q in only.split(',')] if only else range(f0_,f1_,st_)
for f in fr:
    p=f'{outd}/{f:04d}.jpg'
    if os.path.exists(p) and not only:continue
    t0=time.time();state(f/(TOT-1));variant();t1=time.time();S.render.filepath=p;bpy.ops.render.render(write_still=True);print('KARE',f,round(t1-t0,1),round(time.time()-t1,1),flush=True)
