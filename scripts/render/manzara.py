# Manzara: eski-site dalindaki iki korfez fotografindan ufka hizali panorama
# hazirlik: import cv2,numpy as np
# hazirlik: a=cv2.imread('eski/public/properties/luxury-project-that-creates-awareness/03.jpg')[:345];cv2.imwrite('my/A.png',a)
# hazirlik: b=cv2.imread('eski/public/properties/gol-one-villa-private-beach-golkoy/01.jpg');print(b.shape);cv2.imwrite('my/B0.png',b)
# hazirlik: b=cv2.imread('eski/public/film/gol-one-villa-private-beach-golkoy.jpg');k=1920/1366
# hazirlik: m=np.zeros(b.shape[:2],np.uint8)
# hazirlik: f=lambda x,y:(int(x*k),int((y-335)*k+300))
# hazirlik: for x,y in((184,618),(414,612),(607,605),(770,600),(908,596),(1029,592)):cv2.line(m,f(x,y-4),f(x,745),255,9);cv2.circle(m,f(x,y+4),10,255,-1)
# hazirlik: P=[(0,627),(184,617),(414,610),(607,603),(770,599),(908,596),(1040,594)]
# hazirlik: for p,q in zip(P,P[1:]):cv2.line(m,f(*p),f(*q),255,7)
# hazirlik: cv2.imwrite('my/B.png',cv2.inpaint(b,m,5,cv2.INPAINT_TELEA)[430:800])
import cv2,numpy as np
D=50;H0,H1=-60.,110.;UP,DN=7.,11.;W=int((H1-H0)*D);H=int((UP+DN)*D)
th=np.radians(H0+(np.arange(W)+.5)/D);ph=np.radians(UP-(np.arange(H)+.5)/D);TH,PHI=np.meshgrid(th,ph)
def warp(im,f,cx,hy,c,x0,x1,tilt=0,mir=False):
    t=TH-np.radians(c);t=-t if mir else t
    x=cx+f*np.tan(np.clip(t,-1.2,1.2));y=hy-f*np.tan(PHI)/np.cos(t)+(x-cx)*tilt
    out=cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    return out,x,y,(x>=x0)&(x<=x1)&(np.abs(t)<1.2)
A=cv2.imread('my/A_u.png');B=cv2.imread('my/B.png')
fa=3*683/np.tan(np.radians(31));out=np.zeros((H,W,3),np.float32);al=np.zeros((H,W),np.float32)
def sky(o,el):
    b,g,r=[o[...,i] for i in range(3)];lum=.11*b+.59*g+.3*r
    s=((b>r+4)&(lum>132))|(lum>205)&(b>=r-6);land=(~s&(el>-.05)&(el<4.2)).astype(np.uint8);land=cv2.morphologyEx(land,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));land=cv2.morphologyEx(land,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    # only what stands on the horizon counts
    k=int(UP*D);m=np.zeros_like(land);up=np.ones(land.shape[1],bool)
    for y in range(k,int((UP-4.2)*D),-1):up&=cv2.dilate(land[y:y+1],np.ones((1,3),np.uint8))[0]>0;m[y]=up
    m[k-4:k+20]=m[k-5]
    return cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)
E=np.degrees(PHI)
def put(im,f,cx,hy,c,x0,x1,bot0,bot1,tilt=0,feather=4,mir=False,gain=(1,1,1),over=True):
    o,x,y,ok=warp(im,f,cx,hy,c,x0,x1,tilt,mir);o=o*np.float32(gain)
    a=np.clip((.03-E)/.16,0,1);a=np.maximum(a,sky(o,E));a*=np.clip((bot1-y)/(bot1-bot0),0,1)
    w=ok.astype(np.float32)*np.clip(np.minimum(x-x0,x1-x+1e5)/(f*np.radians(max(feather,1e-3))),0,1) if feather else ok.astype(np.float32)
    return o,a,w
sea=lambda im,x0,x1,y0,y1:im[y0:y1,x0:x1].reshape(-1,3).mean(0)
sa=sea(A,900,1450,270,330);sb=sea(B,900,1250,135,175);g=np.clip(sa/sb,.75,1.35);print(sa,sb,g)
c0=41.;L=[(B,1663,960,119,-3,0,1450,300,345,.0137,3,False,g),(A,fa,2049,82*3,c0,6,4092,262*3,286*3,0,5,False,(1,1,1))]
# beyond the photographs the same view goes on, mirrored
L=[(B,1663,960,119,-3-57,0,1450,300,345,.0137,0,True,g),(A,fa,2049,82*3,c0+60,6,4092,262*3,286*3,0,0,True,(1,1,1)),(B,1663,960,119,-3,0,1470,300,345,.0137,2,False,g),L[1]]
for t in L:
    im,f,cx,hy,c,x0,x1,b0,b1,ti,fe,mi,ga=t
    o,a,w=put(im,f,cx,hy,c,x0,x1,b0,b1,ti,fe,mi,ga);w=w[...,None];out=out*(1-w)+o*w;al=al*(1-w[...,0])+a*w[...,0]
hz=np.clip((E+1.0)/.8,0,1)*(1-np.clip((E-.1)/.1,0,1));LU=out@np.float32([.11,.59,.3]);bright=np.clip((LU-120)/60,0,1)*(np.ptp(out,axis=2)<90)*(sky(out,E)<.3)
k=(hz*bright)[...,None]*.75;out=out*(1-k)+np.float32([172,140,112])*k
out=np.clip(out,0,255);cv2.imwrite('my/pano.png',np.dstack([out,al*255]).astype(np.uint8))
# evening: the same picture graded down, lamps in the white houses
f=out/255;lum=f@np.float32([.11,.59,.3]);d=(f**1.35)*.5+lum[...,None]*.04;d=d*np.float32([.60,.62,.68]);d+=np.float32([.05,.048,.06])*np.exp(-np.abs(E)[...,None]/1.1)
rng=np.random.default_rng(2);sat=f.max(-1)-f.min(-1);wh=((lum>.62)&(sat<.16)&(E<-1.2)|(lum>.5)&(sat<.16)&(E<1.6)&(E>-1.4)&(TH<np.radians(-5))&(E>-2.5)).astype(np.uint8);wh=cv2.erode(wh,np.ones((3,3)));ys,xs=np.nonzero(wh);k=rng.choice(len(xs),min(900,len(xs)),False);G=np.zeros(lum.shape,np.float32)
for x,y in zip(xs[k],ys[k]):cv2.circle(G,(int(x),int(y)),int(rng.integers(1,3)),float(rng.uniform(.5,1)),-1)
G=G+cv2.GaussianBlur(G,(0,0),4)*1.6+cv2.GaussianBlur(G,(0,0),14)*1.5;d+=G[...,None]*np.float32([.35,.68,1.])
cv2.imwrite('my/pano_aksam.png',np.dstack([np.clip(d,0,1)*255,al*255]).astype(np.uint8))
def pv(p):
    q=cv2.imread(p,-1).astype(np.float32);a=q[...,3:]/255;return (q[...,:3]*a+np.float32([210,170,130])*(1-a)).astype(np.uint8)
cv2.imwrite('t/pano.png',cv2.resize(np.vstack([pv('my/pano.png'),pv('my/pano_aksam.png')]),None,fx=.23,fy=.23,interpolation=cv2.INTER_AREA))
