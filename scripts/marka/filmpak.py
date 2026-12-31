"""Açılış filmini birleştirir: aile çekimi (sabit kamera, 30 kare/sn) + drone yükselişi (dNNN.jpg, kendi sahnemiz).
   python filmpak.py aile30.mp4 kareler/ stiller/ public/acilis
   Kareler tek tek işlenir; bellekte film tutulmaz."""
import glob,os,subprocess,sys
import cv2,numpy as np
A,D,ST,OUT=sys.argv[1:5]
W,H,FPS,TW=1600,900,30,630                         # TW: telefon kesitinin genişliği
Z0,ZN,X=1.32,40,12                                 # baştaki yakınlık, açılmanın yükselişe taştığı kare, geçiş karesi
rd=lambda p:cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_AREA)
def frames():
    c=cv2.VideoCapture(A)
    while True:
        ok,f=c.read()
        if not ok:return
        yield f
n=0
for last in frames():n+=1
dr=sorted(glob.glob(D+'/d*.jpg'));clean=rd(dr[0]).astype(np.float32)
low=lambda x:cv2.GaussianBlur(x.astype(np.float32),(0,0),40)
g=low(clean)-low(cv2.resize(last,(W,H),interpolation=cv2.INTER_AREA));gb=cv2.resize(g,(last.shape[1],last.shape[0]))  # çekimin rengi bizim kareye uyar
def zoom(x,i):                                     # kamera aileye yakın başlar, yavaşça açılır
    k=x.shape[1]/W;e=min(1,i/(n+ZN-1));e=e*e*(3-2*e);z=Z0+(1-Z0)*e;w,h=W/z,H/z
    if e>=1 and k==1:return x
    x0=min(max(1010*(1-1/z),0),W-w);y0=min(max(560*(1-1/z),0),H-h)
    return cv2.warpAffine(x,np.float32([[k/z,0,x0*k],[0,k/z,y0*k]]),(W,H),flags=(cv2.INTER_AREA if k/z>1.01 else cv2.INTER_CUBIC)|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def seq():
    for i,f in enumerate(frames()):
        x=zoom(f.astype(np.float32)+gb,i);k=max(0,(i-(n-X))/X);k=k*k*(3-2*k)
        yield (x*(1-k)+zoom(clean,i)*k if k else x),0.
    for i,p in enumerate(dr):yield zoom(rd(p).astype(np.float32),n+i),i/(len(dr)-1)
def pipe(p,w,h,crf):return subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {w}x{h} -r {FPS} -i - -c:v libx264 -preset slow -threads 2 -crf {crf} -pix_fmt yuv420p -movflags +faststart -an {p}'.split(),stdin=subprocess.PIPE)
def tall(x,t):
    c=850;a=int(round(min(max(c-TW/2,0),W-TW)));return x[:,a:a+TW].copy()
def still(name,y,t):cv2.imwrite(f'{OUT}/{name}.webp',y,[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(f'{OUT}/{name}-small.webp',tall(y,t),[cv2.IMWRITE_WEBP_QUALITY,76])
os.makedirs(OUT,exist_ok=True);wide,small=pipe(OUT+'/film.mp4',W,H,24),pipe(OUT+'/film-small.mp4',TW,H,25);m=0
for x,t in seq():
    y=np.clip(x,0,255).astype(np.uint8);wide.stdin.write(y.tobytes());small.stdin.write(tall(y,t).tobytes())
    if not m:still('ilk',y,0)
    m+=1
still('aksam',y,1)
for p in(wide,small):p.stdin.close();p.wait()
for h in('gunduz','gece'):
    if os.path.exists(f'{ST}/{h}.jpg'):still(h,rd(f'{ST}/{h}.jpg'),1)
print(n,m/FPS,'sn',{os.path.basename(p):os.path.getsize(p)//1000 for p in glob.glob(OUT+'/*')})
