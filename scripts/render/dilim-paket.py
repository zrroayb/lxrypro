import sys,os
from PIL import Image
S=os.environ.get('RENDER_DIR','./render/');sys.path.insert(0,S)
from renk import renk
O=S+'live/dilim/'
def out(n,im,q=80,w=2000):
    if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=5)
    r=390/844; k=im
    if k.width/k.height>.8:k=k.resize((round(k.width*1000/k.height),1000),Image.LANCZOS)
    k.save(O+n+'-k.webp',quality=74,method=5)
def op(p,t):
    p=S+p;return renk(Image.open(p).convert('RGB'),t) if os.path.exists(p) else None
def crop(im,a,b,c,d):W,H=im.size;return im.crop((int(a*W),int(b*H),int(c*W),int(d*H)))
D=.5;N=1
J=dict(acilis=('fkh/0000.jpg',0),kus=('dy/kus.jpg',D),su=('dy/su.jpg',D),gece=('dy/kusgece.jpg',N),tasev=('pjc/tas-1.jpg',D),salon=('pjc/villa-2.jpg',.8),a1=('dy/a1.jpg',.13),a2=('dy/a2.jpg',.22),a3=('dy/a3.jpg',.3),a4=('dy/a4.jpg',.38),a5=('dy/a5.jpg',D),a6=('dy/a6.jpg',N))
C={'m-tas':('pjc/tas-2.jpg',D,(.24,.02,.72,.62)),'m-su':('dy/suust.jpg',D,(.05,0,.95,1)),'m-ahsap':('dy/kapi.jpg',N,(.1,0,.9,.8)),'m-begonvil':('pjc/tas-1.jpg',D,(.42,.1,.95,.8)),'m-doku':('dy/hali.jpg',.8,(0,.1,1,1)),'p-koy':('pjc/villa-1.jpg',D,(.3,.05,1,1)),'p-yamac':('pjc/site-3.jpg',N,(.1,.1,.75,1)),'p-tas':('pjc/tas-1.jpg',D,(.25,.02,1,1))}
for n,(p,t) in J.items():
    im=op(p,t)
    if im:out(n,im,80)
    else:print('yok',n)
for n,(p,t,c) in C.items():
    im=op(p,t)
    if im:out(n,crop(im,*c),80,1500)
    else:print('yok',n)
print(sum(os.path.getsize(O+f) for f in os.listdir(O) if '-k' not in f)//1024,sum(os.path.getsize(O+f) for f in os.listdir(O) if '-k' in f)//1024)
