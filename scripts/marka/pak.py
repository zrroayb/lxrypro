import sys,os
from PIL import Image,ImageEnhance
for n in ('masa','numune','anahtar','pano'):
    p=f'mk/s/{n}.jpg'
    if not os.path.exists(p):p=f'mk/r/{n}.jpg';print('taslak',n)
    im=Image.open(p).convert('RGB');im=ImageEnhance.Color(ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(.95 if n=='masa' else 1.05)).enhance(1.06)).enhance(1.12)
    im.save(f'live/marka/{n}.webp',quality=82,method=5);h=im.height;w=im.width
    c={'masa':.52,'numune':.4,'anahtar':.5,'pano':.42}[n];x=int((w-h)*c);im.crop((x,0,x+h,h) if n!='pano' else (0,0,w,h)).resize((1000,1000) if n!='pano' else (1200,750),Image.LANCZOS).save(f'live/marka/{n}-k.webp',quality=76,method=5)
