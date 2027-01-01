"""Eve yürüyüşü siteye film olarak koyar: python yurpak.py <film-gun.py çıktısı> <rife klasörü> gun|ay [ad] [kalite]
Çift numaralı kareler çizilir (0-80), çizilmiş tek numaralı kare varsa o da kullanılır. RIFE aradakileri tamamlar: 241 kare, saniyede 30, 8 saniye.
Bilgisayar: public/koleksiyon/<ad>[-ay].mp4, ad verilmezse yuru, 1280x960. Telefon: <ad>-dar[-ay].mp4, ortadan 3:4, 660x880."""
import glob,os,subprocess,sys
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/koleksiyon')
def film(kareler,ad,ek='',kalite=23):
    """kareler: 0001.jpg, 0002.jpg ..."""
    renk='out_color_matrix=bt709:out_range=tv'
    for dar,vf,crf in(('',f'scale=1280:960:{renk}',kalite),('-dar',f'crop=iw*9/16:ih,scale=660:880:flags=lanczos:{renk}',kalite+1)):
        subprocess.run(f'ffmpeg -loglevel error -y -framerate 30 -i {kareler}/%04d.jpg -vf {vf},format=yuv420p,setsar=1 -c:v libx264 -preset slow -crf {crf} -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an {K}/{ad}{dar}{ek}.mp4'.split(),check=True)
if __name__=='__main__':
    from PIL import Image
    from ton import ton
    src,rife,m=sys.argv[1:4];ad=sys.argv[4] if len(sys.argv)>4 else 'yuru';kalite=int(sys.argv[5]) if len(sys.argv)>5 else 23;ek='-ay' if m=='ay' else ''
    no={int(os.path.basename(f)[len(m):-4]):f for f in glob.glob(f'{src}/{m}[0-9]*.jpg')};son=max(no);rife=os.path.abspath(rife)
    if any(i not in no for i in range(1,son,2)):no={i:f for i,f in no.items() if i%2==0}   # aralık hep eşit olmalı
    gir,cik=(os.path.abspath(f'{src}/{x}-{m}') for x in('gir','cik'))
    for d in(gir,cik):os.makedirs(d,exist_ok=True)
    for s,i in enumerate(sorted(no)):
        im=Image.open(no[i]).convert('RGB');(im if ek else ton(im)).save(f'{gir}/{s:04d}.png')
    subprocess.run([f'{rife}/rife-ncnn-vulkan','-i',gir,'-o',cik,'-n',str(son*3+1),'-m','rife-v4.6','-g','-1','-f','%04d.jpg'],cwd=rife,check=True)
    film(cik,ad,ek,kalite)
