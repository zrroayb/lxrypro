"""lightmap + malzeme dokuları -> public/dunya. python doku.py <pişmiş klasör> <hedef>"""
import sys,os,shutil,json
import numpy as np
from PIL import Image
D='/tmp/claude-0/s/061202524305/scratchpad/';src,dst=sys.argv[1:3];os.makedirs(dst,exist_ok=True)
def hsv(a,sat,val):
    g=a.max(-1,keepdims=True);return np.clip((g+(a-g)*sat)*val,0,1)
L=[('my:siva',.3,1.2,(.80,.775,.73),.72),('my:tas',.95,1.75,(.62,.55,.45),.06),('my:zemin',.65,.78,(.50,.44,.36),.42),('my:ceviz',.85,1.9,(.30,.19,.11),.12),('my:ceviz',.8,2.3,(.45,.31,.19),.25),('aerial_grass_rock',.8,1.0,(.26,.20,.12),.25),('dry_ground_rocks',.8,1.1,(.24,.17,.10),.35)]
for i,(t,s,v,c,m) in enumerate(L):
    p=D+'my/'+t[3:]+'_diff.jpg' if t.startswith('my:') else None
    if not p:
        import glob;p=glob.glob(D+f'ph/as/{t}/*/{t}_diff_*.jpg')[0]
    a=(np.asarray(Image.open(p).convert('RGB').resize((1024,1024),Image.LANCZOS))/255.)**2.2
    a=hsv(a,s,v);a=a*(1-m)+np.array(c)*m;print(t,a.reshape(-1,3).mean(0).round(2))
    im=Image.fromarray((np.clip(a,0,1)**(1/2.2)*255).astype('u1'));im.save(f'{dst}/m{i}.webp',quality=78,method=6);im.resize((512,512),Image.LANCZOS).save(f'{dst}/m{i}-small.webp',quality=74,method=6)
try:
    sys.path.insert(0,D+'oi/x');import oidn
except Exception as e:oidn=None;print('OIDN YOK',e)
def sus(a): # ışık haritası gürültüsü: Open Image Denoise (Apache 2.0)
    if not oidn:return a
    a=np.ascontiguousarray(a);o=np.zeros_like(a);d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RTLightmap');h,w=a.shape[:2]
    oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,w,h);oidn.SetSharedFilterImage(f,'output',o,oidn.FORMAT_FLOAT3,w,h);oidn.CommitFilter(f);oidn.ExecuteFilter(f);print(oidn.GetDeviceError(d));oidn.ReleaseFilter(f);oidn.ReleaseDevice(d);return o
import glob
for f in sorted(glob.glob(src+'/L-*.npy')):
    ad=f.split('L-')[1][:-4];a=np.load(f).astype('f4')
    dolu=a.max(-1)>.004;a[~dolu]=0      # kapalı kalan ve boş pikseller komşularıyla dolar, kenardan siyah sızmaz
    for _ in range(10):
        t=np.zeros_like(a);n=np.zeros(dolu.shape,'f4')
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):q=np.roll(a,(dy,dx),(0,1));m=np.roll(dolu,(dy,dx),(0,1));t+=q*m[...,None];n+=m
        y=(~dolu)&(n>0);a[y]=t[y]/n[y][:,None];dolu|=y
    a[~dolu]=a[dolu].mean(0) if ad!='arazi' else 0
    a=sus(a)
    b=np.clip(a/6,0,1)**(1/2.6);im=Image.fromarray((b*255+.5).astype('u1')) # v=0 altta; doku ters çevrilmeden yüklenir
    im.save(f'{dst}/l-{ad}.webp',quality=82,method=4);im.resize((1024,1024),Image.BOX).save(f'{dst}/l-{ad}-small.webp',quality=80,method=4);print(ad,a.max(),a.mean(),os.path.getsize(f'{dst}/l-{ad}.webp')//1024,'KB')
for f in glob.glob(src+'/*.bin')+[src+'/dunya.json']:shutil.copy(f,dst)
