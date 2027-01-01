"""yuzey.py ve manzara.py'den önce: eski-site dalının fotoğrafları (RENDER_DIR/eski/public) büyütülür, teller ve bayrak silinir.
   RENDER_DIR içinde: python hazirlik.py <RealESRGAN_x2plus.pth> manzara ; python yuzey.py ; python hazirlik.py <...pth> yuzey ; sonra yuzey.py tas|duvar|rest ve manzara.py"""
import os,sys
import cv2,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../marka'))
from netlestir import yukle,buyut
m=yukle(sys.argv[1]);yaz=lambda p,x:cv2.imwrite(p,np.round(x).astype(np.uint8))
if sys.argv[2]=='yuzey':
    for n in('s1','s2','s3','s4','f','p'):yaz(f'my/_{n}_u.png',buyut(m,cv2.imread(f'my/_{n}.png')))
else:
    a=cv2.imread('eski/public/properties/luxury-project-that-creates-awareness/03.jpg')[:345]
    u=buyut(m,np.round(buyut(m,a)).astype(np.uint8));yaz('my/A_u.png',cv2.resize(u,(a.shape[1]*3,a.shape[0]*3),interpolation=cv2.INTER_AREA))
    b=cv2.imread('eski/public/film/gol-one-villa-private-beach-golkoy.jpg');k=1920/1366;q=np.zeros(b.shape[:2],np.uint8);f=lambda x,y:(int(x*k),int((y-335)*k+300))
    for x,y in((184,618),(414,612),(607,605),(770,600),(908,596),(1029,592)):cv2.line(q,f(x,y-4),f(x,745),255,9);cv2.circle(q,f(x,y+4),10,255,-1)
    P=[(0,627),(184,617),(414,610),(607,603),(770,599),(908,596),(1040,594)]
    for p,r in zip(P,P[1:]):cv2.line(q,f(*p),f(*r),255,7)
    cv2.imwrite('my/B.png',cv2.inpaint(b,q,5,cv2.INPAINT_TELEA)[430:800])
