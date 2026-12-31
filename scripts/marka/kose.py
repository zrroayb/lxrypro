# Çatı köşelerinde üst üste binen kutuların siyah kalan üst yüzünü komşu yüzün rengiyle doldurur (dr3 -> dr4, st -> st4).
import cv2,json,math,numpy as np
SH={s['name']:s for s in json.load(open('drf.json'))['shots']}
def P(s):
    ex,ez,ey=s['eye'];lx,lz,ly=s['look'];dx,dz=lx-ex,lz-ez
    pit=math.degrees(math.atan2(ly-ey,math.hypot(dx,dz)));sp=9*math.tanh(pit/9)
    sh=math.tan(math.radians(sp))/(2*math.tan(math.radians(s['fov'])/2))
    t=math.radians(pit-sp);h=math.hypot(dx,dz);f=np.array([dx/h,-dz/h,0]);u0=np.array([0,0,1.])
    F=f*math.cos(t)+u0*math.sin(t);R=np.cross(F,u0);R/=np.linalg.norm(R);U=np.cross(R,F)
    k=800/math.tan(math.radians(s['fov'])/2);C=np.array([ex,-ez,ey])
    return C,F,R,U,k,sh*1600
def proj(s,X):
    C,F,R,U,k,sh=P(s);d=np.asarray(X)-C;z=d@F;return 800+k*(d@R)/z,450-k*(d@U)/z+sh
def ray(s,x,y):
    C,F,R,U,k,sh=P(s);d=F+R*(x-800)/k+U*(450+sh-y)/k;return C,d/np.linalg.norm(d)
def blobs(im,x0=560,x1=1300,y0=60,y1=560,t=9,mn=8,mx=260):
    m=(im.max(2)<t).astype('u1');n,l,st,c=cv2.connectedComponentsWithStats(m[y0:y1,x0:x1]);r=[]
    for i in range(1,n):
        if mn<=st[i,4]<=mx and st[i,4]>.45*st[i,2]*st[i,3]:
            r.append((c[i,0]+x0,c[i,1]+y0,st[i,2],st[i,3],st[i,4]))
    return r
import os
J=json.load(open('house.json'));Q=[]
def all_():
    for part in J:
        for m,L in J[part]:
            if m in('plaster','masonry','stone','wall','stucco') or 1:
                for b in L:
                    if isinstance(b,list) and len(b)>=6 and all(isinstance(v,(int,float)) for v in b[:6]):yield part+m,b
B=[(n,b) for n,b in all_() if b[1]+b[4]>3]
for i,(n,a) in enumerate(B):
    for k,b in B[i+1:]:
        ta,tb=a[1]+a[4],b[1]+b[4]
        if abs(ta-tb)>1e-4:continue
        x0,x1=max(a[0],b[0]),min(a[0]+a[3],b[0]+b[3]);z0,z1=max(a[2],b[2]),min(a[2]+a[5],b[2]+b[5])
        if x1-x0>.02 and z1-z0>.02:Q.append((n,k,ta,x0,x1,z0,z1,a,b))
if __name__=='__main__':
    for q in Q:
        c=((q[3]+q[4])/2,-(q[5]+q[6])/2,q[2]);print(q[0],q[1],[round(v,2) for v in q[2:7]],'ekran',[round(float(v)) for v in proj(SH['d125'],c)])
    SS=8;os.makedirs('dr4',exist_ok=True);os.makedirs('st4',exist_ok=True)
    L=[q for q in Q if abs(q[2]-3.2)>.01]
    def duz(im,s):
        o=(im/255.)**2.2
        for _,_,t,x0,x1,z0,z1,a,b in L:
            if s['eye'][2]<=t+.05:continue
            w=a if a[3]>a[5] else b;sx=(1 if w[0]+w[3]/2>(x0+x1)/2 else -1)*(x1-x0)*1.25
            C4=[(x0,-z0,t),(x1,-z0,t),(x1,-z1,t),(x0,-z1,t)];d=[(x+sx,y,z) for x,y,z in C4]
            p=np.array([proj(s,c) for c in C4],'f4');q=np.array([proj(s,c) for c in d],'f4')
            X0,Y0=np.floor(p.min(0)).astype(int)-3;X1,Y1=np.ceil(p.max(0)).astype(int)+3
            if X0<0 or Y0<0 or X1>1600 or Y1>900 or q.min()<0:continue
            W,H=X1-X0,Y1-Y0
            m=np.zeros((H*SS,W*SS),'f4');cv2.fillConvexPoly(m,np.round((p+.0-[X0,Y0])*SS).astype('i4'),1.)
            k=cv2.resize(cv2.GaussianBlur(m,(0,0),SS*.45),(W,H),interpolation=cv2.INTER_AREA)[...,None]
            # komşu üst yüzün rengi: kaydırılmış dörtgenin ortalaması
            c=q.mean(0);pts=[c+(v-c)*r for v in q for r in(.0,.35)];S=np.median([o[int(v[1]),int(v[0])] for v in pts],0)
            r=o[Y0:Y1,X0:X1];o[Y0:Y1,X0:X1]=np.minimum(r+k*S,np.maximum(r,S))
        return np.round(np.clip(o,0,1)**(1/2.2)*255).astype('u1')
    for n,s in SH.items():cv2.imwrite(f'dr4/{n}.jpg',duz(cv2.imread(f'dr3/{n}.jpg'),s),[1,96])
    for n in('gunduz','gece'):cv2.imwrite(f'st4/{n}.jpg',duz(cv2.imread(f'st/{n}.jpg'),SH['d125']),[1,96])
