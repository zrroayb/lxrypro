"""Aile çekimini sakin yürüyüş temposuna indirir; ara kareleri RIFE (MIT) üretir, 30 kare/sn yazar.
   python yuru.py aile.mp4 aile30.mp4 <rife klasörü>
   Çekimde dakikada 165 adım vardı (koşu); yürürken 1,7 kat, kapıda 1,25 kat yavaşlatılır."""
import subprocess,sys
import cv2,numpy as np
A,O,R=sys.argv[1:4];sys.path.insert(0,R)
from rife_ncnn_vulkan_python import Rife
B,K,E=12,112,176                                   # ilk kare, kapıya varış, kapı kapandı
c=cv2.VideoCapture(A);F=[]
for _ in range(E+2):
    ok,f=c.read()
    if not ok:break
    F.append(f)
E=min(E,len(F)-2);H,W=F[0].shape[:2];r=Rife(gpuid=-1,model='rife-v4.6',num_threads=4,width=W,height=H)
p=subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -threads 3 -c:v libx264 -crf 10 -preset fast -pix_fmt yuv420p {O}'.split(),stdin=subprocess.PIPE)
t=float(B);n=0
while t<=E:
    i=int(t);a=round((t-i)*16)/16
    p.stdin.write((F[i+(a==1)] if a in(0,1) else r.process_cv2(F[i],F[i+1],a)).tobytes());n+=1
    k=min(1,max(0,(t-K+8)/16));k=k*k*(3-2*k);t+=.8/(1.7+(1.25-1.7)*k)
p.stdin.close();p.wait();print(n,'kare',round(n/30,2),'sn')
