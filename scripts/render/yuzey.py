# Yuzeyler: eski-site dalindaki fotograflardan (eski/public/...) kesilip dikissiz hale getirilir
import cv2,numpy as np,sys
P='eski/public/properties/';rng=np.random.default_rng(3)
def rect(p,q,w,h,a=1):
    im=cv2.imread(P+p);return cv2.warpPerspective(im,cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_LANCZOS4)
def flat(a,k):
    f=a.astype(np.float32);b=cv2.GaussianBlur(f,(0,0),k);return np.clip(f*(b.mean((0,1))/np.maximum(b,8)),0,255)
def quilt(src,size,bs,ov,tol=.12,wrap=True):
    src=src.astype(np.float32);st=bs-ov;n=int(np.ceil((size)/st));N=n*st+ov;out=np.zeros((N,N,3),np.float32);H,W=src.shape[:2]
    g=src
    for i in range(n):
        for j in range(n):
            y,x=i*st,j*st
            cost=np.zeros((H-bs+1,W-bs+1),np.float32);tgt=np.zeros((bs,bs,3),np.float32);m=np.zeros((bs,bs,3),np.float32)
            if i:tgt[:ov]=out[y:y+ov,x:x+bs];m[:ov]=1
            if j:tgt[:,:ov]=out[y:y+bs,x:x+ov];m[:,:ov]=1
            if wrap and j==n-1:tgt[:,-ov:]=out[y:y+bs,:ov];m[:,-ov:]=1
            if wrap and i==n-1:tgt[-ov:]=out[:ov,x:x+bs];m[-ov:]=1
            if m.any():cost=cv2.matchTemplate(g,tgt*m,cv2.TM_SQDIFF,mask=m)
            c=np.argwhere(cost<=max(cost.min(),0)*(1+tol)+1e-3);cy,cx=c[rng.integers(len(c))];b=src[cy:cy+bs,cx:cx+bs]
            M=np.ones((bs,bs),np.float32)
            def cut(e):
                d=e.copy()
                for r in range(1,len(d)):d[r]+=np.minimum(np.minimum(np.r_[np.inf,d[r-1,:-1]],d[r-1]),np.r_[d[r-1,1:],np.inf])
                p=np.zeros(len(d),int);p[-1]=d[-1].argmin()
                for r in range(len(d)-2,-1,-1):lo=max(0,p[r+1]-1);p[r]=lo+d[r,lo:p[r+1]+2].argmin()
                return p
            old=out[y:y+bs,x:x+bs]
            if j:
                for r,c0 in enumerate(cut(((old[:,:ov]-b[:,:ov])**2).sum(-1))):M[r,:c0]=0
            if i:
                for r,c0 in enumerate(cut(((old[:ov]-b[:ov])**2).sum(-1).T)):M[:c0,r]=0
            if wrap and j==n-1:
                o2=out[y:y+bs,:ov]
                for r,c0 in enumerate(cut(((o2-b[:,-ov:])**2).sum(-1))):M[r,bs-ov+c0:]=0
                old=old.copy();q=old[:,-ov:];q[:]=o2
            if wrap and i==n-1:
                o2=out[:ov,x:x+bs]
                for r,c0 in enumerate(cut(((o2-b[-ov:])**2).sum(-1).T)):M[bs-ov+c0:,r]=0
                old=old.copy();old[-ov:]=o2
            M=cv2.GaussianBlur(M,(0,0),1.1)[...,None];out[y:y+bs,x:x+bs]=b*M+old*(1-M)
    return out[:n*st,:n*st]
def save(name,t,up,bump,blur=1.0,rough=.75):
    t=np.clip(cv2.resize(t,None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC),0,255);t=np.clip(t+.7*(t-cv2.GaussianBlur(t,(0,0),1.4*up)),0,255);cv2.imwrite(f'my/{name}_diff.jpg',t,[1,93])
    g=cv2.cvtColor(t.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)/255;h=cv2.GaussianBlur(g,(0,0),blur*up,borderType=cv2.BORDER_REFLECT)-.6*cv2.GaussianBlur(g,(0,0),30*up);dx=cv2.Sobel(h,5,1,0,ksize=3)*bump;dy=cv2.Sobel(h,5,0,1,ksize=3)*bump
    n=np.dstack([np.ones_like(h),dy,-dx]);n/=np.linalg.norm(n,axis=2,keepdims=True);cv2.imwrite(f'my/{name}_nor.png',(n*.5+.5)*255);print(name,t.shape)
k=1366/900
def disp(L,off=0):return [((x-off)*k,y*k) for x,y in L]
S=rect('feel-the-harmony-of-blue-and-green/05.jpg',disp([(146,125),(334,170),(334,388),(146,392)]),330,370);cv2.imwrite('my/_s1.png',S)
S2=rect('feel-the-harmony-of-blue-and-green/06.jpg',disp([(342,352),(470,327),(470,532),(342,488)]),330,300);cv2.imwrite('my/_s2.png',S2)
S3=rect('silence-of-the-forest-peace-of-the-sea/15.jpg',disp([(1034,300),(1346,264),(1346,452),(1034,470)],674),480,270);cv2.imwrite('my/_s3.png',S3)
S4=rect('gol-one-villa-private-beach-golkoy/12.jpg',disp([(1822,205),(2015,70),(2015,330),(1822,320)],1348),330,330);m=np.zeros(S4.shape[:2],np.uint8)
for x in(44,45,172,173,295,297):cv2.line(m,(x,0),(x,330),255,3)
S4=cv2.inpaint(S4,m,3,cv2.INPAINT_TELEA);S4=cv2.warpAffine(S4,cv2.getRotationMatrix2D((165,165),-13,1.),(330,330),borderMode=cv2.BORDER_REFLECT);cv2.imwrite('my/_s4.png',S4)
F=rect('feel-the-harmony-of-blue-and-green/06.jpg',disp([(262,528),(470,545),(520,650),(400,622)]),300,300);cv2.imwrite('my/_f.png',F)
PL=rect('villa-ten-steps-from-the-sea/03.jpg',disp([(1735,335),(1795,335),(1795,520),(1735,515)],1348),120,300);P2=rect('villa-ten-steps-from-the-sea/03.jpg',disp([(1770,340),(1900,325),(1900,380),(1770,395)],1348),260,110);cv2.imwrite('my/_p.png',P2)
W=cv2.imread(P+'luxury-project-that-creates-awareness/18.jpg')[:,975:1366];cv2.imwrite('my/_w.png',W)
O=rect('luxury-project-that-creates-awareness/13.jpg',[(330,740),(560,790),(470,911),(120,911)],360,300);O=cv2.warpAffine(O,cv2.getRotationMatrix2D((180,150),-52,1.25),(360,300),borderMode=cv2.BORDER_REFLECT)[40:260,60:300];cv2.imwrite('my/_o.png',O)
RG=rect('luxury-project-that-creates-awareness/13.jpg',[(830,690),(1110,740),(1080,900),(650,820)],420,300);cv2.imwrite('my/_r.png',RG)

R=lambda f:cv2.imread(f'my/{f}.png')
w=sys.argv[1] if len(sys.argv)>1 else ''
if w=='tas':save('tas',quilt(flat(R('_s1_u')[10:700],140),1500,230,60),1,5,2)
if w=='duvar':save('duvar',quilt(flat(R('_s4_u')[80:580,80:580],110),1500,230,60),1,5,2)
if w=='rest':
    save('zemin',quilt(flat(R('_f_u')[60:400,120:],50),1000,150,50,.2),1,1.2,2)
    save('siva',quilt(flat(R('_p_u')[34:186],30),900,90,30,.2),1,3,1.5)
    save('ceviz',quilt(flat(np.rot90(W).copy(),60),900,220,60,.2),2,1.2)
    save('mese',quilt(flat(O,60),800,110,34,.15),2,1.0)
    save('hali',quilt(flat(RG[30:],40),800,90,26,.2),2,3)
