"""Açılış filminin drone yükselişi: 126 kare, ailenin arkasındaki sabit görüntü (ilk4k) ve üstünde durulan son görüntünün üç hâli, film-gun.py için VARYANT (json).
   VARYANT=$(python drone.py) python film-gun.py <çıkış> 2560 1440 8 x 0 1 1 200      çıkanı filmpak.py birleştirir
   Gece en sonda çizilir. Gereken: RENDER_DIR içinde yol.py ve hazirlik.py'nin yazdığı yüzeyler."""
import json
import numpy as np
def yol(k,n=125):                                  # kamera: göz, yön, eğim, açı; yumuşak kalkar, yana açılarak yükselir, yumuşak durur
    u=k/n;s=u*u*u*(10-15*u+6*u*u);m=lambda a,b:np.array(a,float)*(1-s)+np.array(b,float)*s
    e=m((-6.4,32.5,6.6),(-24,32,14));e[1]+=14*s*(1-s);d=m((.6,8,1.6),(-2,-6,2.5))-e
    return e,d,54+6*s,s
def kare(ad,k,res,py,**o):
    e,d,f,s=yol(k);l=e+d*8/np.hypot(d[0],d[1]);r=lambda q:[round(float(v),4) for v in q]
    return dict(dict(name=ad,f=105.5,cizgisiz=1,res=res,h=round(.84+.008*s,5),evek=round(.3+.55*s,4),fov=round(f,3),eye=r(e),look=r(l),py=py),**o)
# ilk kareden önce: üst üste gelen duvar parçaları binde bir ayrılır, yoksa köşeleri siyah çıkar; sonra bahçe yolu kurulur (state() yolun üstündeki otları geri getirir, sıra önemli)
AC="S.render.image_settings.quality=97;[a['B'].__setitem__((slice(None),4),a['B'][:,4]-.0009*(np.arange(len(a['B']))%7)) for a in ANIM if a['name'].startswith('buildHouse') and a['mat'] in('panel','masonry')];state(105.5/199);variant();gun(VA['h']);YX=1.2;YI=1;exec(open(D+'yol.py').read());"
FILM='C_.samples=8;C_.adaptive_threshold=.06';DUR='C_.samples=20;C_.adaptive_threshold=.03';B=[3840,2160]
if __name__=='__main__':
    G=[2560,1440];L=[kare('ilk4k',0,B,AC+DUR),kare('k000',0,G,FILM),kare('aksam4k',125,B,DUR)]+[kare('k%03d'%k,k,G,FILM) for k in range(1,126)]
    L+=[kare('gunduz4k',125,B,DUR,h=.5,evek=0),kare('gece4k',125,B,DUR,h=1,evek=.75,ay=.85)]
    print(json.dumps(dict(shots=L)))
