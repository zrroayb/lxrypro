"""Koy Evi'ne yürüyüş: kapak görselinin durduğu yerden başlar, terası geçer, açılan kapıdan salona girer, sola döner; salon görselinde biter.
python yuruyus.py <kare> <gece 0|1> [en boy] [ilk son adım]  -> film-gun.py için VARYANT (json). Kapı film zamanı f ile açılır (199 kapalı, 183 açık)."""
import json,sys
import numpy as np
N,ay=int(sys.argv[1]),int(sys.argv[2]);res=[int(v) for v in sys.argv[3:5]];a,b,st=[int(v) for v in sys.argv[5:8]] or (0,N,1)
# s, göz x z y, bakış yönü (derece: 0 = +x, sola dönüş artar), bakış yüksekliği farkı (derece), açı, film zamanı
yon=lambda e,l:float(np.degrees(np.arctan2(-(l[1]-e[1]),l[0]-e[0])));egim=lambda e,l:float(np.degrees(np.arctan2(l[2]-e[2],np.hypot(l[0]-e[0],l[1]-e[1]))))
A,Al=(-24,15.2,3.0),(-5.4,-2.2,3.3);B,Bl=(-3.4,2.9,1.55),(-6.4,-3.2,1.2)
P=[(0,*A,yon(A,Al),egim(A,Al),52,199),(.16,-19.6,10.6,2.5,40,0,53,197),(.32,-14.2,4.6,1.95,31,-.6,55,189),(.44,-10.6,1.35,1.7,13,-1,58,183),
   (.56,-7.7,.42,1.62,4,-1,61,183),(.68,-5.9,1.5,1.58,12,-1.6,64,183),(.82,-4.2,2.65,1.56,62,-2.4,66,183),(1,*B,yon(B,Bl),egim(B,Bl),66,183)]
def pch(xs,ys,x):
    xs=np.array(xs,float);ys=np.array(ys,float);h=np.diff(xs);d=np.diff(ys)/h;m=np.zeros(len(xs))
    for i in range(1,len(xs)-1):
        if d[i-1]*d[i]>0:w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    i=int(np.clip(np.searchsorted(xs,x)-1,0,len(h)-1));t=np.clip((x-xs[i])/h[i],0,1)
    return float(ys[i]*(2*t**3-3*t*t+1)+h[i]*m[i]*(t**3-2*t*t+t)+ys[i+1]*(3*t*t-2*t**3)+h[i]*m[i+1]*(t**3-t*t))
S=[]
for i in sorted(range(a,b,st),key=lambda i:(min((q for q in range(4) if i%(16>>q)==0),default=4),i)):   # önce seyrek kareler
    x,z,y,yn,eg,fov,f=[pch([p[0] for p in P],[p[k] for p in P],i/(N-1)) for k in range(1,8)];r=np.radians(yn)
    look=[x+8*np.cos(r),z-8*np.sin(r),y+8*np.tan(np.radians(eg))]
    s=dict(name=f'{"ay" if ay else "gun"}{i:03d}',f=round(f,3),h=1.0 if ay else round(.845+.025*i/(N-1),4),eye=[round(q,4) for q in(x,z,y)],look=[round(float(q),4) for q in look],fov=round(fov,3))
    ic=float(np.clip((i/(N-1)-.44)/.2,0,1));s['evek']=round((.2 if ay else .75)*ic*ic*(3-2*ic),3)
    if ay:s['ay']=.85
    if res:s['res']=res
    S.append(s)
print(json.dumps({'shots':S}))
