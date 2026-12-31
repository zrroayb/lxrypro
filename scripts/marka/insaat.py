"""Açılış filmi: boş arsadan bitmiş eve, kamera hiç kıpırdamaz. film-gun.py için VARYANT (json) yazar; seyrek kareler önce çizilir.
VARYANT=$(python insaat.py) python film-gun.py <çıktı> 1600 900 14 day 0 0 1 200   -> gun-000.jpg gece-000.jpg dar-000.jpg dargece-000.jpg …
python insaat.py nokta   -> evin köşelerinin ekrandaki yerleri (site.config.ts, home.rise.lines): kırmızı ölçü çizgilerini site kendisi çizer"""
import sys,json,math
KAM=dict(genis=dict(eye=[-25,20.5,4.6],look=[-5.5,-1.5,5.0],fov=54,res=[1600,900]),dar=dict(eye=[-29,24,6],look=[-3.5,-1.5,7.2],fov=36,res=[640,1280]))
SON=105.5;ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(min(1,max(0,(v-a)/(b-a))))
def shots():
    L=[]
    for ad,cam,N,ay in(('gun','genis',49,0),('gece','genis',49,1),('dar','dar',33,0),('dargece','dar',33,1)):
        for i in range(N):
            f=i/(N-1)*SON;t=f/199;s=dict(name=f'{ad}-{i:03d}',f=round(f,3),h=1.0 if ay else .82,**KAM[cam])
            if ay:s.update(ay=.85,lamba=round(ss(.2,.33,t),3),evek=round(.45*(1-ss(.2,.33,t)),3))
            L.append((min((q for q in range(4) if i%(16>>q)==0),default=4),ay,ad!='gun' and ad!='gece',i,s))
    return [q[4] for q in sorted(L,key=lambda q:q[:4])]
def nokta(cam,x,z,y):
    """dünya -> resim (0..1); film-gun.py variant() ile aynı kamera"""
    ex,ez,ey=cam['eye'];lx,lz,ly=cam['look'];W,H=cam['res'];dx,dz=lx-ex,lz-ez;D=math.hypot(dx,dz);pit=math.degrees(math.atan2(ly-ey,D));sp=9*math.tanh(pit/9);a=math.radians(pit-sp);h=2*math.tan(math.radians(cam['fov'])/2);sh=math.tan(math.radians(sp))/h
    X,Z,Y=x-ex,z-ez,y-ey;fx,fz=dx/D,dz/D;ileri=X*fx+Z*fz;yan=-X*fz+Z*fx;der=ileri*math.cos(a)+Y*math.sin(a);dik=-ileri*math.sin(a)+Y*math.cos(a)
    return [round(.5+yan/der/h,4),round(.5-(dik/der/h-sh)*W/H,4)]
KUTU=dict(zemin=(-8,8,-.1,3.9,-5,4.5),ust=(-.6,8,3.9,6.5,-5,3.6),havuz=(-16.6,-10.8,-.1,-.1,-12.4,3.2))
if __name__=='__main__':
    if sys.argv[1:]==['nokta']:
        print(json.dumps({c:{k:[nokta(KAM[c],x,z,y) for y in dict.fromkeys((y0,y1)) for x,z in((x0,z1),(x1,z1),(x1,z0),(x0,z0))] for k,(x0,x1,y0,y1,z0,z1) in KUTU.items()} for c in KAM}))
    else:print(json.dumps(dict(cizgisiz=1,shots=shots())))
