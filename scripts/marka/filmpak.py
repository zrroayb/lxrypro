"""Açılış filmini birleştirir: aile çekimi (sabit kamera, 30 kare/sn) + drone yükselişi (kNNN.jpg, drone.py ile film-gun.py).
   python filmpak.py kisiler/ cizimler/ public/acilis
   cizimler: drone.py'nin listesi (kNNN, ilk4k, aksam4k, gunduz4k, gece4k). Ailenin arkası baştan sona tek net resimdir (ilk4k),
   çekimden yalnız yürüyenler (kisiler/, kisi.py yapar) alınır. Kareler tek tek işlenir; bellekte film tutulmaz."""
import glob,os,subprocess,sys
import cv2,numpy as np
KI,D,OUT=sys.argv[1:4]
W,H,FPS,TW=2560,1440,30,1008                       # TW: telefon kesitinin genişliği
Z0,ZN,X=1.32,40,12                                 # baştaki yakınlık, açılmanın yükselişe taştığı kare, geçiş karesi
ORTA=850/1600                                      # telefon kesitinin ortası
n=len(glob.glob(KI+'/*.npz'));dr=sorted(glob.glob(D+'/k*.jpg'));rd=lambda p:cv2.imread(p).astype(np.float32)
net=cv2.resize(rd(D+'/ilk4k.jpg'),(5120,2880),interpolation=cv2.INTER_CUBIC)   # kisi.py'nin ölçüsü
low=lambda x:cv2.GaussianBlur(cv2.resize(x,(640,360),interpolation=cv2.INTER_AREA),(0,0),12)
ilk=rd(dr[0]);net+=cv2.resize(low(ilk)-low(net),(net.shape[1],net.shape[0]))   # iki çizimin ışığı aynı olur
def oz(x,a=.35):return x+a*(x-cv2.GaussianBlur(x,(0,0),1.1))
def zoom(x,i):                                     # kamera aileye yakın başlar, yavaşça açılır
    k=x.shape[1]/W;e=min(1,i/(n+ZN-1));e=e*e*(3-2*e);z=Z0+(1-Z0)*e;w,h=W/z,H/z
    if e>=1 and k==1:return x
    x0=min(max(1616*(1-1/z),0),W-w);y0=min(max(896*(1-1/z),0),H-h)
    if k/z>1.2:x=cv2.GaussianBlur(x,(0,0),.33*k/z)  # küçülürken titremesin
    return cv2.warpAffine(x,np.float32([[k/z,0,(x0+.5/z)*k-.5],[0,k/z,(y0+.5/z)*k-.5]]),(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def hiza(a,c):                                     # a'yı c'nin yerine oturtur (kamera iki karede biraz ilerler)
    h,w=c.shape[:2];g=lambda x:cv2.cvtColor(cv2.resize(x,(w//2,h//2),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY)
    f=cv2.calcOpticalFlowFarneback(g(c),g(a),None,.5,5,15,3,7,1.5,0);f=2*cv2.resize(f,(w,h));y,x=np.mgrid[0:h,0:w].astype(np.float32)
    return cv2.remap(a,x+f[...,0],y+f[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def sakin(a,c,b):                                  # çizimin kareden kareye oynayan ışık lekelerini yatıştırır, ayrıntıya dokunmaz
    d=cv2.GaussianBlur((hiza(a,c)+hiza(b,c))/2-c,(0,0),2);return c+.67*d*np.exp(-(d/14)**2)
def ucus():
    a=c=rd(dr[0])
    for i in range(len(dr)):
        b=rd(dr[min(i+1,len(dr)-1)]);yield sakin(a,c,b) if 0<i<len(dr)-1 else c
        a,c=c,b
def seq():
    for i in range(n):
        q=np.load(f'{KI}/{i:03d}.npz');f=net.copy()
        if q['m'].size:
            x,y=q['xy'];m=q['m'].astype(np.float32)[...,None]/255;s=f[y:y+m.shape[0],x:x+m.shape[1]];s[:]=s*(1-m)+q['f']*m
        x=zoom(f,i);k=max(0,(i-(n-X))/X);k=k*k*(3-2*k);yield x*(1-k)+zoom(oz(ilk),i)*k if k else x
    for i,x in enumerate(ucus()):yield zoom(oz(x),n+i)
def pipe(p,w,h,o):return subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {w}x{h} -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pix_fmt yuv420p {o} -movflags +faststart -an {p}'.split(),stdin=subprocess.PIPE)
def tall(x):h,w=x.shape[:2];t=round(w*TW/W);a=int(round(w*ORTA-t/2));return x[:,a:a+t].copy()
def still(name,y,q=82):cv2.imwrite(f'{OUT}/{name}.webp',y,[cv2.IMWRITE_WEBP_QUALITY,q]);cv2.imwrite(f'{OUT}/{name}-small.webp',tall(y),[cv2.IMWRITE_WEBP_QUALITY,q-4])
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);V='-c:v libx264 -preset slow -profile:v high -aq-mode 3 -crf ';m=0
    # hafif: yavaş internet için aynı ölçüde, daha küçük dosya
    wide=[pipe(f'{OUT}/film{k}.mp4',W,H,V+o) for k,o in(('','23 -maxrate 14M -bufsize 20M'),('-hafif','29 -maxrate 5M -bufsize 6M'))]
    small=[pipe(f'{OUT}/film-small{k}.mp4',TW,H,V+o) for k,o in(('','24 -maxrate 7M -bufsize 10M'),('-hafif','30 -maxrate 1800k -bufsize 2500k'))]
    for x in seq():
        y=np.clip(x,0,255).round().astype(np.uint8);z=tall(y)
        for p in wide:p.stdin.write(y.tobytes())
        for p in small:p.stdin.write(z.tobytes())
        if not m:still('ilk',y)
        m+=1
    for p in wide+small:p.stdin.close();p.wait()
    for h in('aksam','gunduz','gece'):still(h,np.clip(oz(rd(f'{D}/{h}4k.jpg')),0,255).round().astype(np.uint8))
    print(n,m/FPS,'sn',{os.path.basename(p):os.path.getsize(p)//1000 for p in glob.glob(OUT+'/*')})
