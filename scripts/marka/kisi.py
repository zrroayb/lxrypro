"""Aile çekiminden yalnız yürüyenleri (gölgeleri ve kapı ışığıyla) ayırıp iki kat netleştirir.
   python kisi.py aile30.mp4 tam.jpg RealESRGAN_x2plus.pth kisiler/ [ilk son]"""
import os,sys
import cv2,numpy as np
from netlestir import yukle,buyut
A,P,M,O=sys.argv[1:5];a,b=[int(v) for v in sys.argv[5:7]] or (0,9999);os.makedirs(O,exist_ok=True)
K=cv2.imread(P).astype(np.float32);m=yukle(M);c=cv2.VideoCapture(A);i=-1
while True:
    ok,f=c.read();i+=1
    if not ok or i>=b:break
    o=f'{O}/{i:03d}.npz'
    if i<a or os.path.exists(o):continue
    f=f.astype(np.float32);d=cv2.GaussianBlur(np.abs(f-K-np.median(f-K,(0,1))).max(2),(0,0),1.5);d[:,:740]=0;d[:,2040:]=0;d[:380]=0;d[1110:]=0
    q=cv2.dilate((d>10).astype(np.uint8),np.ones((9,9)));k,l,st,_=cv2.connectedComponentsWithStats(q);q=np.isin(l,[j for j in range(1,k) if st[j,4]>900]).astype(np.uint8)
    q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((15,15)))
    if not q.any():np.savez(o,m=np.zeros(0,np.uint8),f=np.zeros(0),xy=(0,0));continue
    y,x=np.nonzero(q);x0,x1,y0,y1=max(0,x.min()-14),x.max()+15,max(0,y.min()-14),y.max()+15
    n=buyut(m,f[y0:y1,x0:x1].round().astype(np.uint8));al=cv2.resize(cv2.GaussianBlur(q[y0:y1,x0:x1].astype(np.float32),(0,0),2.5),(n.shape[1],n.shape[0]))
    np.savez_compressed(o,m=(al*255).astype(np.uint8),f=n.round().astype(np.uint8),xy=(2*x0,2*y0))
