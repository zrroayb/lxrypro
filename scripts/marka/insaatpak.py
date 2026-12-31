"""Açılışın üç anını siteye hazırlar: python insaatpak.py <film-gun.py çıktısı>
public/insaat/ ilk (boş arsa), kaba (kolon ve döşeme), son (bitmiş ev); her biri .webp, -small (dik ekran), -gece, -gece-small"""
import os,sys
from PIL import Image
D=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__))+'/../../public/insaat';os.makedirs(O,exist_ok=True)
for yazi,a,b in(('ilk',0,0),('kaba',27,18),('son',48,32)):
    for gece in(0,1):
        for ad,i,ek in((('gun','gece')[gece],a,''),(('dar','dargece')[gece],b,'-small')):
            Image.open(f'{D}/{ad}-{i:03d}.jpg').save(f"{O}/{yazi}{'-gece'*gece}{ek}.webp",quality=82,method=6)
