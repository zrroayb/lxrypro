# colour finish for the film: a little more light, contrast and warmth; same for every frame
import numpy as np
from PIL import Image,ImageFilter
def renk(im,t=0):
    a=np.asarray(im.convert('RGB'),np.float32)/255
    ev=np.clip((t-.835)/.06,0,1)            # evening keeps its darkness
    ic=np.clip((t-.755)/.02,0,1)*(1-ev)      # indoors by day: already warm
    a=a**(1-(.17-.07*ic)*(1-ev))                      # lift
    k=.38;a=a+k*(a*a*(3-2*a)-a)              # soft S
    l=(a@np.float32([.3,.59,.11]))[...,None];sat=1.17-.05*ev
    a=l+(a-l)*sat
    w=1-ic*1.3;a=a*np.float32([1+.022*w,1.0,1-.028*w])
    o=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    return o.filter(ImageFilter.UnsharpMask(radius=1.1,percent=45,threshold=2))
if __name__=='__main__':
    import sys
    if sys.argv[1]=='--as':renk(Image.open(sys.argv[2]),.5).save(sys.argv[3],quality=93);sys.exit()
    for p in sys.argv[2:]:renk(Image.open(p),int(p[-8:-4])/199).save(sys.argv[1]+p[-8:-4]+'.jpg',quality=94)
