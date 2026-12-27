import re,sys
sys.path.insert(0,'.');from logo import *
a=open('live/ana.html').read()
fonts=re.search(r'@font-face.*?\n@font-face.*?\n',a,re.S).group(0)
matsH=re.search(r' <div class="mats">.*?\n </div>',a,re.S).group(0)
matsC=re.search(r'/\* materials.*?(?=/\* six)',a,re.S).group(0)
film=re.search(r'// ---- opening.*?(?=jobs\.push\(\(\)=>head)',a,re.S).group(0)
N=svg('currentColor',extra=' aria-hidden="true"');Nw=svg('#fff',None,' aria-hidden="true"')
def run(rep,reds,ink='#e4e7e6',cls=''):
    x=P;d=r=''
    for k in range(rep):
        for i,w in enumerate(W):
            p=arch(x,w);d+=p
            if k*4+i in reds:r+=p
            x+=w+P
    return f'<svg class="{cls}" viewBox="0 0 {x} {H}" aria-hidden="true"><path fill="{ink}" fill-rule="evenodd" d="M0 0H{x}V{H}H0Z{d}"/><path fill="#c92d18" d="{r}"/></svg>'
BASE='''*{box-sizing:border-box;margin:0}
:root{--paper:#e4e7e6;--ink:#1c1f20;--soft:#4d5456;--red:#c92d18;--gut:clamp(20px,5vw,88px);--gap:clamp(96px,13vw,216px)}
body{background:var(--paper);color:var(--ink);font:400 1.1875rem/1.5 Archivo,Arial,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3{font-weight:620;font-stretch:88%;letter-spacing:-.04em;word-spacing:.07em;line-height:1;text-wrap:balance}
h1{font-size:clamp(3.3rem,9.4vw,11rem)}
h2{font-size:clamp(2.7rem,6.4vw,6.8rem)}
h3{font-size:clamp(1.8rem,2.9vw,3rem)}
p{max-width:33rem;text-wrap:pretty}
a{color:inherit}
picture{display:contents}
img{display:block;width:100%;height:100%;object-fit:cover}
button{font:inherit;color:inherit;background:none;border:0;padding:0;text-align:left;cursor:pointer}
:focus-visible{outline:3px solid var(--red);outline-offset:4px}
.wrap{padding-inline:var(--gut)}
.part{margin-top:var(--gap)}
.more{display:inline-block;padding:10px 0;font-weight:600;text-decoration:underline;text-decoration-color:var(--red);text-decoration-thickness:3px;text-underline-offset:7px}
header{position:fixed;z-index:20;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px var(--gut);font-size:1.0625rem;background:var(--paper);transition:background .25s linear,color .25s linear}
header.film{background:transparent;color:#fff}
header a{display:inline-flex;align-items:center;min-height:44px;text-decoration:none}
nav a:hover{text-decoration:underline;text-underline-offset:7px}
.logo{gap:11px;font-weight:650;font-stretch:88%;letter-spacing:-.045em;font-size:1.72rem;line-height:1}
.logo svg{height:1.62rem;width:auto;display:block}
nav{display:flex;gap:clamp(14px,2.4vw,32px)}
footer{display:flex;flex-wrap:wrap;gap:8px 32px;align-items:center;padding:28px var(--gut);font-size:1.0625rem}
footer span{margin-right:auto}
footer a{display:inline-flex;align-items:center;min-height:44px}
@media(max-width:767px){body{font-size:1.125rem}header nav a:nth-child(2){display:none}.logo{font-size:1.45rem}.logo svg{height:1.36rem}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
'''
HEAD=lambda t,s,pre='',css='':f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="claude:search" content="{s}">
<meta name="robots" content="noindex">
{pre}<style>
{fonts}{BASE}{css}</style>
<script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("live")</script>
</head>
<body>
<header><a class="logo" href="index.html" aria-label="Revakta, ana sayfa">{N}Revakta</a><nav><a href="tr-projeler.html">Projeler</a><a href="marka.html">Marka</a><a href="tr-iletisim.html">İletişim</a></nav></header>
<main>
'''
FOOT='''</main>
<footer><span>Demo site, firma ve projeler hayalidir.</span><a href="marka.html">Marka kılavuzu</a><a href="tr-hakkimizda.html">Hakkımızda</a></footer>
'''
pic=lambda n,alt,c='',lazy=True:f'<picture><source media="(max-width:767px)" srcset="{n}-k.webp"><img {"loading=lazy " if lazy else ""}{c}src="{n}.webp" alt="{alt}"></picture>'
css='''
/* the first screen is the mark itself: four arches, the widest one opens */
#open{height:100svh;position:relative}
.live #open{height:240svh}
#hold{position:sticky;top:0;height:100svh;overflow:hidden}
#hold h1{position:absolute;left:var(--gut);top:clamp(84px,12svh,132px);max-width:8.6em}
#lint{position:absolute;inset:auto 0 0;height:56svh;background:var(--ink)}
#lint div,#film{overflow:hidden}
#lint div{position:absolute;bottom:0;top:calc(100%*7/62);border-radius:50vw 50vw 0 0}
#lint div:nth-child(1){left:5.714%;width:8.571%}
#lint div:nth-child(2){left:20%;width:13.333%}
#lint div:nth-child(3){left:39.048%;width:20%}
#lint div:nth-child(1){left:calc(100%*6/105);width:calc(100%*9/105)}
#lint div:nth-child(2){left:calc(100%*21/105);width:calc(100%*14/105)}
#lint div:nth-child(3){left:calc(100%*41/105);width:calc(100%*21/105)}
#film{position:absolute;left:calc(100%*68/105);width:calc(100%*31/105);bottom:0;height:calc(56svh*55/62);border-radius:50vw 50vw 0 0}
.live #film{left:0;width:100%;height:100%;border-radius:0;will-change:clip-path}
#move{position:absolute;inset:0;transform-origin:50% 50%}
#move canvas,#move img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#move canvas{opacity:0}
.on #move canvas{opacity:1}

.say{font-size:clamp(2.1rem,4.9vw,5.4rem);line-height:1.08;max-width:19em;text-wrap:pretty;font-weight:560;font-stretch:88%;letter-spacing:-.035em;word-spacing:.05em}
.say b{font-weight:inherit;color:var(--red)}

.do{display:grid;grid-template-columns:21fr 25fr 31fr;gap:clamp(20px,5vw,84px);margin-top:clamp(40px,6vw,96px);align-items:start}
.do a{text-decoration:none;display:block}
.bow{position:relative;height:clamp(340px,43vw,760px);border-radius:50vw 50vw 0 0;overflow:hidden;background:var(--ink)}
.bow i{position:absolute;inset:0;clip-path:inset(100% 0 0 0);transition:clip-path .7s cubic-bezier(.7,0,.2,1)}
a:hover .bow i,a:focus-visible .bow i,.show .bow i{clip-path:inset(0)}
.do h3{margin-top:24px}
.do p{margin-top:.6em;color:var(--soft)}

.word{background:var(--red);color:#fff;padding-block:clamp(72px,9vw,150px)}
.word dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:48px clamp(28px,4vw,72px);margin-top:clamp(48px,7vw,120px)}
.word dt{word-spacing:.09em;font-size:clamp(1.8rem,2.9vw,3rem);font-weight:620;font-stretch:88%;letter-spacing:-.04em;line-height:1}
.word dd{margin:.9em 0 0;max-width:27rem}

.kit{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(12px,1.6vw,26px);margin-top:clamp(40px,6vw,96px)}
.kit figure{grid-column:1/-1}
.kit figure:nth-child(2){grid-column:1/8;padding-left:var(--gut)}
.kit figure:nth-child(3){grid-column:8/13;padding-right:var(--gut)}
.kit .ph{overflow:hidden;aspect-ratio:2/1}
.kit figure:nth-child(2) .ph,.kit figure:nth-child(3) .ph{aspect-ratio:auto;height:clamp(300px,40vw,720px)}
.kit figcaption{padding-top:12px;color:var(--soft)}
.kit figure:first-child figcaption{padding-left:var(--gut)}
.proof{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);column-gap:clamp(32px,6vw,110px);align-items:end;padding-right:var(--gut)}
.proof .ph{aspect-ratio:16/11;overflow:hidden}
.proof p{margin-top:1.2em}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px clamp(32px,6vw,110px);align-items:end}

.road{list-style:none;padding:0;margin-top:clamp(40px,6vw,96px);display:grid;grid-template-columns:9fr 11fr 14fr 17fr 21fr;gap:clamp(14px,2vw,34px);align-items:start}
.road i{display:block;height:clamp(120px,15vw,250px);background:var(--ink);border-radius:50vw 50vw 0 0}
.road li:last-child i{background:var(--red)}
.road h3{font-size:clamp(1.35rem,1.75vw,1.9rem);margin-top:20px;letter-spacing:-.03em}
.road p{margin-top:.6em;font-size:1.0625rem;line-height:1.45}

.end{position:relative;background:var(--ink);color:var(--paper);overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:end;padding-top:clamp(72px,9vw,150px)}
.end>div{padding:0 0 clamp(56px,7vw,110px) var(--gut)}
.end p{margin-top:1.3em}
.end small{display:block;margin-top:.2em;font-size:1rem;color:#b4bbba}
.end svg{display:block;width:100%;height:auto}
.button{display:inline-flex;align-items:center;min-height:56px;padding:0 30px;background:var(--red);color:#fff;font-weight:600;text-decoration:none}
.button:hover{background:#fff;color:var(--ink)}
@media(max-width:767px){
 .do,.word dl,.proof,.two,.road,.end{grid-template-columns:minmax(0,1fr)}
 .do{gap:56px}.bow{height:auto;aspect-ratio:31/37}
 .do a:nth-child(1) .bow{width:66%}.do a:nth-child(2) .bow{width:82%}
 .kit figure:nth-child(2),.kit figure:nth-child(3){grid-column:1/-1;padding:0}
 .kit .ph,.kit figure:nth-child(2) .ph,.kit figure:nth-child(3) .ph{height:auto;aspect-ratio:1/1}
 .kit figcaption,.kit figure:first-child figcaption{padding:10px var(--gut) 14px}
 .proof{padding:0}.proof>div:last-child{padding:36px var(--gut) 0}.proof .ph{aspect-ratio:1/1}
 .road{gap:34px}.road li{display:grid;grid-template-columns:var(--w) 1fr;column-gap:22px;align-items:start}.road i{height:104px;grid-row:1/3}.road h3{margin-top:4px;font-size:1.6rem}.road p{grid-column:2}
 .end>div{padding-right:var(--gut);padding-bottom:48px}
}
'''+matsC+'''
@media(max-width:767px){
 .mats{flex-direction:column;height:min(150svh,980px)}
 .mats img{left:0;top:50%;width:100%;height:max(100%,min(75svh,490px));transform:translateY(-50%)}
 .mats button>span{padding:0 var(--gut) 18px;width:100%}
 .mats small{position:absolute;visibility:hidden}
 .mats [aria-expanded=true] small{position:static;visibility:visible}
 .kit figure:first-child .ph{aspect-ratio:16/10}
}
'''
index=HEAD('Revakta Yapı önizleme','Hayali inşaat markası Revakta için demo ana sayfa: logonun kemerlerinden açılan giriş, marka vaadi, işler, üç söz, marka uygulamaları, malzemeler, süreç ve iletişim.','<link rel="preload" as="image" href="@A@/d000.webp" media="(min-width:768px)">\n<link rel="preload" as="image" href="@A@/t000.webp" media="(max-width:767px)">\n',css)+f'''
<section id="open"><div id="hold">
 <h1>Gölgesi olan evler.</h1>
 <div id="lint"><div>{pic("dilim/m-tas","",lazy=False)}</div><div>{pic("dilim/m-su","",lazy=False)}</div><div>{pic("dilim/m-begonvil","",lazy=False)}</div></div>
 <div id="film"><div id="move"><picture><source media="(max-width:767px)" srcset="@A@/t000.webp"><img src="@A@/d000.webp" alt="Dilimlere ayrılmış bir ev; kaydırınca birleşir" fetchpriority="high"></picture><canvas aria-hidden="true"></canvas></div></div>
</div></section>

<section class="part wrap"><p class="say">Revak, evin önündeki <b>gölgedir</b>. İçerisi ile dışarısı orada buluşur. Adımızı oradan aldık, çünkü biz de bir geçişi yönetiyoruz: çizim masasından şantiyeye.</p></section>

<section class="part wrap"><h2>Ne yapıyoruz</h2>
 <div class="do">
  <a href="tr-projeler-tas-ev.html"><div class="bow">{pic("dilim/t1","Taş ev, pergola ve begonvil")}<i>{pic("dilim/m-ahsap","")}</i></div><h3>Taş ev yenileme</h3><p>Eski duvar kalır, ev yeniden kurulur.</p></a>
  <a href="tr-projeler-yamac-evleri.html"><div class="bow">{pic("dilim/s1","Yamaca dizilmiş üç ev")}<i>{pic("dilim/s3","")}</i></div><h3>Küçük site</h3><p>Az sayıda ev, her birinin kendi manzarası.</p></a>
  <a href="tr-projeler-koy-evi.html"><div class="bow">{pic("dilim/salon","Denize açılan salon")}<i>{pic("dilim/v3","")}</i></div><h3>Villa</h3><p>Tek arsa, tek aile, baştan sona bir ekip.</p></a>
 </div>
</section>

<section class="part word wrap"><h2>Üç söz veriyoruz</h2>
 <dl><div><dt>Tek sorumlu</dt><dd>Projeden teslime kadar aynı şantiye şefi. Sorunuzun cevabını kimden alacağınız ilk gün bellidir.</dd></div><div><dt>Açık keşif</dt><dd>Her kalemin metrajı ve birim fiyatı sözleşmenin ekindedir. Değişiklik, imzalanmadan sahaya inmez.</dd></div><div><dt>Önce numune</dt><dd>Taş, doğrama ve ahşap cepheye çıkmadan önce şantiyede kurulur. Onayınız o numuneye verilir.</dd></div></dl>
</section>

<section class="part"><div class="wrap two"><h2>Panodan anahtara</h2><p>İşe başladığımız gün sokakta gördüğünüz kemer, evin anahtarını aldığınız gün elinizdedir.</p></div>
 <div class="kit">
  <figure><div class="ph">{pic("marka/pano","Şantiye panosu: Gölgesi olan evler yazısı ve kemerler")}</div><figcaption>Şantiye panosu</figcaption></figure>
  <figure><div class="ph">{pic("marka/masa","Keşif dosyası, antetli kâğıt ve kartvizitler, üstlerinde kemer gölgeleri")}</div><figcaption>Keşif dosyası, mektup, kartvizit</figcaption></figure>
  <figure><div class="ph">{pic("marka/anahtar","Pirinç anahtar ve üzerinde Koy Evi yazan kırmızı etiket")}</div><figcaption>Teslim günü</figcaption></figure>
 </div>
</section>

<section class="part proof"><div class="ph">{pic("marka/numune","Ahşap kutuda taş, sıva, ahşap ve havuz mozaiği numuneleri")}</div><div><h2>Numune kutusu</h2><p>Katalogdan seçtirmeyiz. Taşı, sıvayı, ahşabı ve mozaiği bir kutuda getiririz. Güneşe koyar, elinizi sürer, öyle karar verirsiniz.</p></div></section>

<section class="part"><div class="wrap two"><h2>Beş malzeme</h2><p>Her evde aynı beş şeyden yola çıkarız. Bir dilime dokunun, açılsın.</p></div>
{matsH}
</section>

<section class="part wrap"><h2>İlk günden teslime</h2>
 <ol class="road">
  <li style="--w:36px"><i></i><h3>Arsa</h3><p>İmar durumuna ve zemine bakarız. Yapılamayacak olanı da söyleriz.</p></li>
  <li style="--w:46px"><i></i><h3>Proje</h3><p>Mimari, statik ve tesisat tek dosyada birleşir. Fiyat o dosyadan çıkar.</p></li>
  <li style="--w:58px"><i></i><h3>Kaba yapı</h3><p>Her döküm öncesi donatı kontrol edilir, fotoğrafı size gelir.</p></li>
  <li style="--w:74px"><i></i><h3>İnce iş</h3><p>Gelen her taş ve doğrama, onayladığınız numuneyle karşılaştırılır.</p></li>
  <li style="--w:94px"><i></i><h3>Teslim</h3><p>Evi birlikte gezer, eksikleri birlikte yazarız. Liste kapanmadan iş bitmez.</p></li>
 </ol>
</section>

<section class="part end"><div><h2>Arsanızı konuşalım</h2><p>Ada ve parsel numarası ilk görüşme için yeter.</p><p><b>ornek@example.com<br>+90 000 000 00 00</b><small>Örnek iletişim bilgisi</small></p><p><a class="button" href="tr-iletisim.html">İletişime geçin</a></p></div>{svg("#e4e7e6",extra=' aria-hidden="true"')}</section>
'''+FOOT+'''
<script>
{
const $=(s,e=document)=>[...e.querySelectorAll(s)],id=s=>document.getElementById(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=t=>t*t*(3-2*t);
const live=document.documentElement.classList.contains("live"),small=matchMedia("(max-width:767px)").matches,open_=id("open"),hold=id("hold"),head=document.querySelector("header");
const jobs=[];
'''+film.replace('const aim=()=>clamp(scrollY/(open_.offsetHeight-innerHeight)/.88)*(COUNT-1);','const aim=()=>clamp((way()-.3)/.6)*(COUNT-1);').replace('ac/','@A@/').replace('/*N*/40/*N*/','@N@')+'''
// ---- the widest arch of the mark grows until it is the whole screen
function way(){return scrollY/(open_.offsetHeight-innerHeight)}
if(live){const film=id("film"),move=id("move"),h1=hold.querySelector("h1");let now=-1,raf=0,last=0;
 const draw=p=>{const W=hold.clientWidth,H=hold.clientHeight,e=soft(clamp(p/.5)),m=(a,b)=>a+(b-a)*e,L=W*68/105,R=W*6/105,T=H-H*.56*55/62,r=W*31/210;
  film.style.clipPath=`inset(${m(T,0)}px ${m(R,0)}px 0 ${m(L,0)}px round ${m(r,0)}px ${m(r,0)}px 0 0)`;
  const s0=small?.6:.66,cx=L+(W-L-R)/2,cy=T+(H-T)*.5,fx=small?.52:.5,fy=small?.52:.47;
  move.style.transform=`translate(${m(cx-W/2-(fx-.5)*W*s0,0)}px,${m(cy-H/2-(fy-.5)*H*s0,0)}px) scale(${m(s0,1)})`;
  head.classList.toggle("film",e>.93&&scrollY<open_.offsetHeight-60)};
 const tick=n=>{const dt=Math.min(50,n-last);last=n;const t=clamp(way(),0,1.2);now=now<0?t:now+(t-now)*(1-Math.exp(-dt/80));if(Math.abs(t-now)<.0004)now=t;draw(now);raf=now===t?0:requestAnimationFrame(tick)};
 jobs.push(()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}});addEventListener("resize",()=>draw(now));draw(clamp(way(),0,1.2))}

if(matchMedia("(hover:none)").matches){const o=new IntersectionObserver(l=>l.forEach(e=>e.target.parentNode.classList.toggle("show",e.isIntersecting)),{rootMargin:"-20% 0px -50% 0px"});$(".bow").forEach(t=>o.observe(t))}
const mats=$(".mats button"),pick=b=>mats.forEach(m=>m.setAttribute("aria-expanded",m===b));
for(const b of mats){b.onclick=()=>pick(b);b.onpointerenter=e=>e.pointerType==="mouse"&&pick(b)}
const all=()=>jobs.forEach(j=>j());all();addEventListener("scroll",all,{passive:true});addEventListener("resize",all);
}
</script>
</body>
</html>'''
draft=len(sys.argv)<2
index=index.replace('@A@','acd' if draft else 'ac').replace('@N@','(small?2:3)' if draft else '40')
open('live/index.html','w').write(index)

g='''
.top{padding-top:clamp(130px,20vh,220px)}
.top p{margin-top:1.4em;font-size:1.375rem;line-height:1.45;max-width:38rem}
.big{display:grid;grid-template-columns:1fr 1fr;margin-top:clamp(48px,7vw,110px)}
.big div{display:grid;place-items:center;padding:clamp(48px,9vw,150px) 8vw}
.lock{display:flex;align-items:center;gap:.28em;font-weight:650;font-stretch:88%;letter-spacing:-.045em;font-size:clamp(2.6rem,6.4vw,6.8rem);line-height:1}
.lock svg{height:.95em;width:auto}
.rule{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:32px clamp(32px,6vw,110px);align-items:start}
.rule p+p{margin-top:1em}
.col{display:grid;grid-template-columns:14fr 21fr 31fr;gap:clamp(12px,1.6vw,26px)}
.col div{border-radius:50vw 50vw 0 0;height:clamp(300px,34vw,560px);display:flex;flex-direction:column;justify-content:flex-end;padding:26px;font-size:1.0625rem}
.col b{font-size:clamp(1.4rem,2vw,2rem);font-stretch:88%;letter-spacing:-.03em;line-height:1.1}
.talk{width:100%;border-collapse:collapse;font-size:clamp(1.25rem,1.9vw,1.75rem);line-height:1.3;letter-spacing:-.015em}
.talk th{font-size:1.0625rem;letter-spacing:0;text-align:left;font-weight:600;padding:0 24px 14px 0}
.talk td{width:50%;padding:20px 28px 20px 0;border-top:1px solid #b4bbba;vertical-align:top}
.talk td:last-child{color:var(--soft);text-decoration:line-through;text-decoration-color:var(--red);text-decoration-thickness:2px}
.aa{font-size:clamp(6rem,17vw,18rem);font-weight:650;font-stretch:88%;letter-spacing:-.05em;line-height:.9}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,1.6vw,26px)}
.shots div{aspect-ratio:16/10;overflow:hidden}
@media(max-width:767px){.big,.rule,.shots{grid-template-columns:minmax(0,1fr)}.big div{padding:64px 20px}.col div{padding:14px 12px;height:250px;font-size:.9375rem;overflow-wrap:anywhere}.col b{font-size:1.2rem}}
'''
marka=HEAD('Marka kılavuzu, Revakta','Hayali inşaat markası Revakta için marka kılavuzu: logo, renkler, yazı, dil ve uygulamalar.','',g)+f'''
<section class="wrap top"><h1>Marka kılavuzu</h1><p>Revakta tek bir fikre dayanır: iyi evin gölgesi olur. Logo, renk, dil ve fotoğraf bu fikri tekrar eder.</p></section>
<div class="big"><div style="background:#f3f4f3"><span class="lock">{N}Revakta</span></div><div style="background:var(--ink);color:var(--paper)"><span class="lock">{N}Revakta</span></div></div>
<section class="part wrap rule"><h2>Logo</h2><div><p>Bir kiriş, dört kemer. Kemerler soldan sağa genişler: arsadan teslime açılan yol. Son kemer kırmızıdır, çünkü kapı odur.</p><p>Çevresinde en az ilk ayak kadar boşluk kalır. 20 pikselden küçük kullanılmaz. Kemer sayısı, sırası ve kırmızının yeri değişmez. Kırmızı zeminde logo tek renk, beyazdır.</p></div></section>
<section class="part wrap rule"><h2>Renk</h2><div class="col"><div style="background:var(--red);color:#fff"><b>Kiremit</b>#C92D18</div><div style="background:var(--ink);color:var(--paper)"><b>Gölge</b>#1C1F20</div><div style="background:var(--paper);box-shadow:inset 0 0 0 2px var(--ink)"><b>Kireç</b>#E4E7E6</div></div></section>
<section class="part wrap rule"><h2>Yazı</h2><div><div class="aa">Ağaç</div><p style="margin-top:1.6em">Tek yazı ailesi: Archivo. Başlıklar yarı dar ve kalın, metinler normal genişlikte. Başlık bir cümledir ve büyük harfle bağırmaz.</p></div></section>
<section class="part wrap rule"><h2>Dil</h2><table class="talk"><thead><tr><th>Böyle deriz</th><th>Böyle demeyiz</th></tr></thead><tbody><tr><td>Teras gölgede kalır, öğlen de oturulur.</td><td>Hayalinizdeki yaşam sizi bekliyor.</td></tr><tr><td>Bu arsaya havuz sığmaz.</td><td>İmkânsızı başarıyoruz.</td></tr><tr><td>Değişiklik, imzalanmadan sahaya inmez.</td><td>Kaliteden ödün vermiyoruz.</td></tr></tbody></table></section>
<section class="part"><div class="wrap rule" style="margin-bottom:clamp(40px,5vw,80px)"><h2>Gölge</h2><p>Her ürün fotoğrafında kemerlerin gölgesi düşer. Logo görünmese de fotoğrafın bize ait olduğu bellidir.</p></div>
<div class="shots"><div>{pic("marka/masa","Keşif dosyası, mektup ve kartvizitler")}</div><div>{pic("marka/anahtar","Anahtar ve etiketi")}</div><div>{pic("marka/numune","Numune kutusu")}</div><div>{pic("marka/pano","Şantiye panosu")}</div></div></section>
'''+FOOT+'</body></html>'
open('live/marka.html','w').write(marka)
