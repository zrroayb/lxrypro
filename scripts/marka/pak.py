"""Baskı görsellerini siteye koyar: python scripts/marka/pak.py <sahne.py çıktısı> ; public/brand içine büyük ve telefon boyu yazar."""
import os,sys
import numpy as np
from PIL import Image
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/brand')
for n,c in (('masa',.62),('numune',.4),('anahtar',.72),('pano',.42)):
    a=np.asarray(Image.open(f'{sys.argv[1]}/{n}.jpg').convert('RGB'),np.float32)/255
    l=(a@np.float32([.3,.59,.11]))[...,None];a=(l+(a-l)*.9)*np.float32([1.05,1,.93]);a=a+.12*(a*a*(3-2*a)-a)   # warm, a little softer in colour
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'));w,h=im.size
    im.save(f'{out}/{n}.webp',quality=80,method=6)
    if n!='pano':x=int((w-h)*c);im=im.crop((x,0,x+h,h))
    im.thumbnail((1200,1200));im.save(f'{out}/{n}-small.webp',quality=76,method=6)
