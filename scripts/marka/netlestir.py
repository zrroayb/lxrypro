"""Açılış filminin karelerini iki kat büyütüp netleştirir (Real-ESRGAN x2plus, BSD-3; sitede model yer almaz).
   python netlestir.py RealESRGAN_x2plus.pth <çıkış klasörü> <kare ya da klasör>...      çıkanı filmpak.py birleştirir
   Renk ve ışık asıl kareden gelir, modelden yalnız ayrıntı alınır. Var olan kare yeniden işlenmez."""
import glob,os,sys,time
import cv2,numpy as np,torch,spandrel
def yukle(p):
    torch.set_num_threads(len(os.sched_getaffinity(0)));m=spandrel.ModelLoader().load_from_file(p).model.eval().to(memory_format=torch.channels_last)
    son=[c for c in m.modules() if isinstance(c,torch.nn.Conv2d)][-1];f=son.forward
    def tam(x):                                   # son katman tam duyarlıkta: gökyüzünde basamak olmaz
        with torch.autocast('cpu',enabled=False):return f(x.float())
    son.forward=tam;return m
def buyut(m,im):
    h,w=im.shape[:2];x=np.pad(im,((8,8+(-h)%2),(8,8+(-w)%2),(0,0)),'reflect')[...,::-1].copy()
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):y=m(torch.from_numpy(x).permute(2,0,1)[None].float().div(255).contiguous(memory_format=torch.channels_last))
    y=y[0].permute(1,2,0).numpy()[16:16+2*h,16:16+2*w,::-1]*255
    a=cv2.resize(im.astype(np.float32),(2*w,2*h),interpolation=cv2.INTER_CUBIC);low=lambda q:cv2.GaussianBlur(q,(0,0),12)
    return np.clip(y+low(a)-low(y),0,255)
if __name__=='__main__':
    m=yukle(sys.argv[1]);O=sys.argv[2];os.makedirs(O,exist_ok=True)
    L=[q for a in sys.argv[3:] for q in (sorted(glob.glob(a+'/*.jpg')) if os.path.isdir(a) else [a])]
    for p in L:
        o=f'{O}/{os.path.splitext(os.path.basename(p))[0]}.png'
        if os.path.exists(o):continue
        t=time.time();cv2.imwrite(o+'.tmp.png',np.round(buyut(m,cv2.imread(p))).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1]);os.replace(o+'.tmp.png',o);print(os.path.basename(o),round(time.time()-t,1),flush=True)
