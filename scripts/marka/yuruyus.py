"""Proje kapağından yürüyüş; her ev başka bir yere varır. Kapak görselinin durduğu yerden başlar, sayfanın ikinci görselinde biter.
koy: terası geçer, açılan kapıdan salona girer, sola döner. tas: pergolanın altına girer, sofranın başından denize döner. yamac: tepeden ilk evin havuz başına iner.
python yuruyus.py <koy|tas|yamac> <kare> <gece 0|1> [en boy] [ilk son adım]  -> film-gun.py için VARYANT (json). Koy Evi'nde kapı film zamanı f ile açılır (199 kapalı, 183 açık)."""
import json,sys
import numpy as np
EV=sys.argv[1];N,ay=int(sys.argv[2]),int(sys.argv[3]);res=[int(v) for v in sys.argv[4:6]];a,b,st=[int(v) for v in sys.argv[6:9]] or (0,N,1)
# s, göz x z y, bakış yönü (derece: 0 = +x, sola dönüş artar), bakış yüksekliği farkı (derece), açı, film zamanı
yon=lambda e,l:float(np.degrees(np.arctan2(-(l[1]-e[1]),l[0]-e[0])));egim=lambda e,l:float(np.degrees(np.arctan2(l[2]-e[2],np.hypot(l[0]-e[0],l[1]-e[1]))))
A,Al=(-24,15.2,3.0),(-5.4,-2.2,3.3);B,Bl=(-3.4,2.9,1.55),(-6.4,-3.2,1.2)
YOL=dict(koy=[(0,*A,yon(A,Al),egim(A,Al),52,199),(.16,-19.6,10.6,2.5,40,0,53,197),(.32,-14.2,4.6,1.95,31,-.6,55,189),(.44,-10.6,1.35,1.7,13,-1,58,183),
   (.56,-7.7,.42,1.62,4,-1,61,183),(.68,-5.9,1.5,1.58,12,-1.6,64,183),(.82,-4.2,2.65,1.56,62,-2.4,66,183),(1,*B,yon(B,Bl),egim(B,Bl),66,183)],
 tas=[(0,-11.5,17.5,1.8,yon((-11.5,17.5),(.5,0)),egim((-11.5,17.5,1.8),(.5,0,2.9)),50,199),(.26,-9.1,14.1,1.72,57,3.4,52,199),(.5,-6.6,11.1,1.66,70,1.6,55,199),(.72,-5,9.4,1.63,97,0,57,199),(.88,-4.4,8.7,1.62,125,-1.2,57,199),(1,-4.2,8.45,1.62,139,-1.6,56,199)],
 yamac=[(0,14,21,9.5,yon((14,21),(46,-7)),egim((14,21,9.5),(46,-7,1.9)),56,199),(.24,14.6,17.6,8.4,43,-9.5,56,199),(.5,16,11.6,5.6,50,-8.2,57,199),(.74,17.5,6,2.9,62,-4.6,59,199),(1,18.1,2.5,1.8,74.5,-1.2,60,199)])
P=YOL[EV]
# gündüzün saati (ilk kare, son karede eklenen), gözün gölgeye alışması (başladığı yer, süresi, gündüz, gece)
H0,H1,G0,G1,GG,GA=dict(koy=(.845,.025,.44,.2,.75,.2),tas=(.82,.035,.5,.4,.45,.1),yamac=(.835,.03,0,1,0,0))[EV]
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
    s=dict(name=f'{"ay" if ay else "gun"}{i:03d}',f=round(f,3),h=1.0 if ay else round(H0+H1*i/(N-1),4),eye=[round(q,4) for q in(x,z,y)],look=[round(float(q),4) for q in look],fov=round(fov,3))
    ic=float(np.clip((i/(N-1)-G0)/G1,0,1));s['evek']=round((GA if ay else GG)*ic*ic*(3-2*ic),3)
    if ay:s['ay']=.85
    if res:s['res']=res
    S.append(s)
V=dict(shots=S)
if EV=='tas':V['kind']='tas'
if EV=='yamac':V.update(kind='site',copies=[[35.5,-3,.2],[71,-6,.4]])
print(json.dumps(V))
