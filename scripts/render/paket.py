"""Rendered pictures -> what the site loads.
python scripts/render/paket.py <render folder>   (needs Pillow, numpy)
  flh/ (screens), fph/ (phones): 0000.jpg ... -> public/film/<view>/*.bin (packs of webp), content/film.json, public/stills/
  pjc/villa-1.jpg ... -> public/projects/<slug>.webp (+ -2, -3 and -small)
"""
import io,sys,os,re,json,math,glob,shutil
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from renk import renk
S=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'../..');Q=int(os.environ.get('Q','74'))
src=open(os.path.join(HERE,'film.py')).read();ns=dict(np=np,math=math)
exec(src[src.index('def pch('):src.index("KT=[k[0]")],ns);K=ns['K'];pch=ns['pch']
PIC=[float(m) for m in re.findall(r"\((-?[.\d]+),'[a-z]+-1'\)",src)];PW,PH,PY=1.62,1.12,1.62
def cam(t,phone,W,H):
    ex,ez,ey,lx,lz,ly,fov,_=[pch([k[0] for k in K],[k[i] for k in K],t) for i in range(1,9)]
    dx,dz=lx-ex,lz-ez;d=math.hypot(dx,dz);pit=math.degrees(math.atan2(ly-ey,d));sp=9*math.tanh(pit/9);a=math.radians(fov);g=0
    if phone:
        x=min(1,max(0,(d-8)/7));g=x*x*(3-2*x);a=math.radians(fov*(.80-.08*g));o=1+.12*g;ex,ez=lx-dx*o,lz-dz*o
    sh=math.tan(math.radians(sp))/(2*math.tan(a/2))+(.17*g if phone else 0);p=math.radians(pit-sp)
    f=np.array([dx/d*math.cos(p),math.sin(p),dz/d*math.cos(p)]);r=np.array([-dz/d,0,dx/d]);u=np.cross(r,f)
    def pr(P):
        q=np.array(P)-(ex,ey,ez);z=q@f
        if z<.1:return None
        k=2*math.tan(a/2);return .5+(q@r)/z/k,.5-((q@u)/z/k-sh)*W/H
    return pr
info={}
for d,view,focus in(('flh','desktop',.72),('fph','phone',.5)):
    L=sorted(glob.glob(f'{S}/{d}/[0-9]*.jpg'));T=200 if not L else None
    if not L:print(view,'kare yok');continue
    W,H=Image.open(L[0]).size;have=[int(os.path.basename(p)[:4]) for p in L];TOT=int(os.environ.get('TOT','200'))
    step=next(s for s in(1,2,4,8) if all(i in have for i in range(0,TOT,s)));use=list(range(0,TOT,step));use+=[] if use[-1]==TOT-1 or TOT-1 not in have else [TOT-1]
    out=f'{ROOT}/public/film/{view}';shutil.rmtree(out,ignore_errors=True);os.makedirs(out);n=0
    packs=[];seen=set();N=len(use)
    for lv,sp in enumerate((16,8,4,2,1)):
        fr=[j for j in range(N) if (j%sp==0 or (lv==0 and j==N-1)) and j not in seen];seen|=set(fr);m=max(1,round(len(fr)/8))
        for k,part in enumerate(np.array_split(fr,m)):
            if not len(part):continue
            name=f'{lv}-{k}.bin';o=0;rows=[]
            with open(f'{out}/{name}','wb') as fh:
                for j in part:
                    b=io.BytesIO();renk(Image.open(f'{S}/{d}/{use[j]:04d}.jpg'),use[j]/(TOT-1)).save(b,'WEBP',quality=Q,method=5);b=b.getvalue();fh.write(b);rows.append([int(j),o,len(b)]);o+=len(b)
            n+=o;packs.append(dict(file=name,level=lv,frames=rows))
    panes={}
    for j,i in enumerate(use):
        t=i/(TOT-1)
        if not .84<=t<=.9:continue
        c=cam(t,view=='phone',W,H);R=[]
        for z in PIC:
            p=[c((-.535,y,z+s*PW/2)) for y in(PY-PH/2,PY+PH/2) for s in(-1,1)]
            if any(q is None for q in p):break
            x=[q[0] for q in p];y=[q[1] for q in p];R.append([round(v,4) for v in(min(x),min(y),max(x)-min(x),max(y)-min(y))])
        if len(R)==3:panes[j]=R
    sharp={}
    for q in sorted(glob.glob(f'{S}/fkh/[0-9]*.jpg')) if view=='desktop' else []:   # large pictures for the places where a text is read
        i=int(os.path.basename(q)[:4])
        if i in use:sharp[use.index(i)]=f'net-{i}.webp';renk(Image.open(q),i/(TOT-1)).save(f'{out}/net-{i}.webp',quality=80,method=5)
    info[view]=dict(sharp=sharp,count=len(use),width=W,height=H,focus=focus,panes=panes,packs=packs);print(view,len(use),'kare',step,'adim',n//1024,'KB')
    plan=open(f'{ROOT}/lib/story.ts').read();st=[('start',0.)]+[(m[0],float(m[1])) for m in re.findall(r"^  (\w+): \{.*?still: ([.\d]+)",plan,flags=re.M)]
    os.makedirs(f'{ROOT}/public/stills',exist_ok=True)
    for name,t in st:
        i=min(have,key=lambda k:abs(k-t*(TOT-1)));im=renk(Image.open(f'{S}/{d}/{i:04d}.jpg'),i/(TOT-1));s=(1600,1000) if view=='desktop' else (780,1688);im.resize(s,Image.LANCZOS).save(f"{ROOT}/public/stills/{name}-{'desktop' if view=='desktop' else 'mobile'}.webp",quality=78,method=5)
if info:json.dump(dict(path='/film',views=info),open(f'{ROOT}/content/film.json','w'),separators=(',',':'))
os.makedirs(f'{ROOT}/public/projects',exist_ok=True)
for a,slug in(('villa','koy-evi'),('site','yamac-evleri'),('tas','tas-ev')):
    for i in(1,2,3):
        p=f'{S}/pjc/{a}-{i}.jpg'
        if not os.path.exists(p):print('eksik',p);continue
        im=renk(Image.open(p),{'villa-2':.8,'villa-3':1,'site-3':1}.get(f'{a}-{i}',.5));o=f"{ROOT}/public/projects/{slug}{'' if i==1 else f'-{i}'}"
        im.resize((1600,1200),Image.LANCZOS).save(o+'.webp',quality=80,method=5);im.resize((1200,900),Image.LANCZOS).save(o+'-small.webp',quality=76,method=5)
