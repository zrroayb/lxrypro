"""revak.py çıktısını siteye koyar: python revakpak.py <geniş klasör> <dik klasör>
public/koleksiyon/kemer[-aksam|-ay] geniş, kemer[-aksam|-ay]-dik dik ekran; saydam WebP. Karelerin her ikincisi yeter (gate.ts, STEP)."""
import glob,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/koleksiyon')
for src,dik in ((sys.argv[1],''),(sys.argv[2],'-dik')):
    for v,ek in (('gun',''),('aksam','-aksam'),('gece','-ay')):
        fs=[f for f in glob.glob(f'{src}/{v}[0-9][0-9].png') if int(f[-6:-4])%2==0];d=f'{K}/kemer{ek}{dik}'
        if not fs:continue
        os.makedirs(d,exist_ok=True)
        def yaz(f):Image.open(f).save(f'{d}/{f[-6:-4]}.webp',quality=80,alpha_quality=90,method=5)
        with ThreadPoolExecutor(2) as p:list(p.map(yaz,fs))
        print(d[len(K)+1:],len(fs),round(sum(os.path.getsize(x) for x in glob.glob(d+'/*'))/1e6,2),'MB')
