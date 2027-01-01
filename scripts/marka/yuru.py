"""Aile çekimini açılış filmine hazırlar: ara kareleri RIFE (MIT) üretir, yürüyenleri kendi net karemize yerleştirir.
   python yuru.py cekim.mp4 tam.jpg aile30.mp4 <rife klasörü>
   Çekim yalnız yol ve kapı bölgesidir (1920x1080 karede x 560–1520, y 290–830), kişiler iki kat büyük çekilir.
   Çekimde dakikada 115 adım var; 1,1 kat yavaşlatılınca sakin yürüyüş olur. Daha fazlası süzülme gibi durur."""
import subprocess,sys
import cv2,numpy as np
A,P,O,R=sys.argv[1:5];sys.path.insert(0,R)
from rife_ncnn_vulkan_python import Rife
B,YAVAS=3,1.1
c=cv2.VideoCapture(A);F=[]
while True:
    ok,f=c.read()
    if not ok:break
    F.append(f)
h,w=F[0].shape[:2];r=Rife(gpuid=-1,model='rife-v4.6',num_threads=3,width=w,height=h)
K=cv2.imread(P).astype(np.float32);H,W=K.shape[:2];q=W/1920
x0,y0,x1,y1=[int(round(v*q)) for v in(560,290,1520,830)];cw,ch=x1-x0,y1-y0;plate=K[y0:y1,x0:x1].copy()
low=lambda x:cv2.GaussianBlur(x,(0,0),40)
son=F[-1].astype(np.float32);renk=low(plate)-low(cv2.resize(son,(cw,ch),interpolation=cv2.INTER_CUBIC))
kenar=np.zeros((ch,cw),np.float32);kenar[24:-24,24:-24]=1;kenar=cv2.GaussianBlur(kenar,(0,0),10)[...,None]
p=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -threads 3 -c:v libx264 -crf 10 -preset fast -pix_fmt yuv420p {O}'.split(),stdin=subprocess.PIPE)
t=float(B);n=0
while t<=len(F)-2:
    i=int(t);a=round((t-i)*16)/16
    f=(F[i+(a==1)] if a in(0,1) else r.process_cv2(F[i],F[i+1],a)).astype(np.float32)
    d=cv2.GaussianBlur(np.abs(f-son).max(2),(0,0),1.5);m=(d>9).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    k,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((9,9))));m=np.isin(l,[j for j in range(1,k) if st[j,4]>500]).astype(np.float32)   # yalnız yürüyenler, gölgeleri ve kapı ışığı
    m=cv2.resize(cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),4),(cw,ch),interpolation=cv2.INTER_LINEAR)[...,None]*kenar
    g=K.copy();g[y0:y1,x0:x1]=plate*(1-m)+(cv2.resize(f,(cw,ch),interpolation=cv2.INTER_CUBIC)+renk)*m
    p.stdin.write(np.clip(g,0,255).astype(np.uint8).tobytes());n+=1;t+=.8/YAVAS
p.stdin.close();p.wait();print(n,'kare',round(n/30,2),'sn')
