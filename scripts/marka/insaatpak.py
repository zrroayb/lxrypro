"""Açılış filmini siteye hazırlar: python insaatpak.py <film-gun.py çıktısı>. Eksik kare varsa en yakın çizilmiş kare konur (deneme için).
public/insaat/<gun|gece|dar|dargece>/NN.webp; hareketsiz sayfa ve ilk an için ilk, son, iskele (.webp, -small, -gece, -gece-small)"""
import os,sys,glob
from PIL import Image
D=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__))+'/../../public/insaat';top=eksik=0
kare=lambda ad,i,N:min((k for k in range(N) if os.path.exists(f'{D}/{ad}-{k:03d}.jpg')),key=lambda k:abs(k-i))
for ad,N,q in(('gun',49,70),('gece',49,72),('dar',33,68),('dargece',33,70)):
    os.makedirs(f'{O}/{ad}',exist_ok=True)
    for i in range(N):
        k=kare(ad,i,N);eksik+=k!=i;f=f'{O}/{ad}/{i:02d}.webp';Image.open(f'{D}/{ad}-{k:03d}.jpg').save(f,quality=q,method=4);top+=os.path.getsize(f)
for yazi,a,b in(('ilk',0,0),('son',48,32),('iskele',36,24)):
    for gece in(0,1):
        for ad,i,N,ek in((('gun','gece')[gece],a,49,''),(('dar','dargece')[gece],b,33,'-small')):
            Image.open(f'{D}/{ad}-{kare(ad,i,N):03d}.jpg').save(f"{O}/{yazi}{'-gece'*gece}{ek}.webp",quality=80,method=5)
print(top//1024,'KB, eksik kare',eksik)
