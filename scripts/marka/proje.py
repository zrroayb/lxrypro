"""Proje görsellerini siteye koyar: python scripts/marka/proje.py <film-gun.py çıktısı>
public/projects (4:3) ve ana sayfanın tam ekran görselleri public/home (salondaki tabloyla aynı kadraj, 1.62 x 1.12)."""
import glob,os,sys
from PIL import Image
from ton import ton
pub=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public');r=1.62/1.12
for f in sorted(glob.glob(f'{sys.argv[1]}/*-ev*.jpg')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGB');im=ton(im);w,h=im.size
    im.save(f'{pub}/projects/{n}.webp',quality=82,method=6);im.resize((1200,900),3).save(f'{pub}/projects/{n}-small.webp',quality=76,method=6)
    if n[-1].isdigit():continue
    hh=int(w/r);y=int((h-hh)*.55);c=im.crop((0,y,w,y+hh));c.save(f'{pub}/home/{n}.webp',quality=84,method=6);c.resize((1300,int(1300/r)),3).save(f'{pub}/home/{n}-small.webp',quality=78,method=6)
    print(n)
