"""Yürüyüş karelerini siteye koyar: python yurpak.py <film-gun.py çıktısı> <rife klasörü> gun|ay [ad] [kalite]
Çift numaralı kareler çizilir, aradakini RIFE tamamlar. Çizilmiş tek numaralı kare varsa o kullanılır.
Bilgisayar: public/koleksiyon/<ad>[-ay], ad verilmezse yuru, 1280x960. Telefon: <ad>-dar[-ay], her ikinci kare, ortadan 3:4."""
import glob,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from ton import ton
src,rife,m=sys.argv[1:4];AD=sys.argv[4] if len(sys.argv)>4 else 'yuru';KA=int(sys.argv[5]) if len(sys.argv)>5 else 80;ek='-ay' if m=='ay' else '';K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/koleksiyon')
no={int(os.path.basename(f)[len(m):-4]):f for f in glob.glob(f'{src}/{m}[0-9]*.jpg')};son=max(no);ara=f'{src}/ara';os.makedirs(ara,exist_ok=True)
for i in range(1,son,2):
    o=f'{ara}/{m}{i:03d}.png'
    if i in no or os.path.exists(o):continue
    subprocess.run([f'{rife}/rife-ncnn-vulkan','-0',no[i-1],'-1',no[i+1],'-o',o,'-m',f'{rife}/rife-v4.6','-g','-1'],check=True,capture_output=True)
def yaz(i):
    im=Image.open(no.get(i) or f'{ara}/{m}{i:03d}.png').convert('RGB');im=im if ek else ton(im);ad=f'{i:02d}.webp'
    im.save(f'{K}/{AD}{ek}/{ad}',quality=KA,method=5)
    if i%2==0:
        w,h=im.size;x=(w-h*3//4)//2;im.crop((x,0,x+h*3//4,h)).resize((660,880),Image.LANCZOS).save(f'{K}/{AD}-dar{ek}/{ad}',quality=KA-4,method=5)
for d in(AD,AD+'-dar'):os.makedirs(f'{K}/{d}{ek}',exist_ok=True)
with ThreadPoolExecutor(4) as p:list(p.map(yaz,range(son+1)))
for d in(AD,AD+'-dar'):print(d+ek,len(os.listdir(f'{K}/{d}{ek}')),round(sum(os.path.getsize(f) for f in glob.glob(f'{K}/{d}{ek}/*'))/1e6,2),'MB')
