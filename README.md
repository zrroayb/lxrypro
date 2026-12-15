# BIEL Invest · The Collection

Biel Invest'in en üst segment portföyleri için vitrin sitesi. Ana sayfada Bodrum yarımadasının 3B kabartma haritası var; konutlar bölge iğneleri olarak görünüyor. Portföy sayfası tüm konutları bölge ve tipe göre süzüp fiyata göre sıralıyor; her konutun kendi sayfası var. Diller: İngilizce, Rusça, Türkçe.

## Koleksiyon

Seçim bielinvest.com'daki en pahalı ilanlardan yapıldı (Aralık 2026):

| No. | Mülk | Bölge | Fiyat |
| --- | --- | --- | --- |
| 01 | Kazıklı Koyu'nda Yat İskeleli Özel Koy Malikanesi | Kazıklı | €12.037.037 |
| 02 | Göl / One | Gölköy | Fiyat için iletişime geçin |
| 03 | Farkındalığını Hissedeceğin Özel Tasarım Bir Yaşam | Yalıkavak | €4.250.000 |
| 04 | Mavinin Yeşille Olan Uyumu | Türkbükü | €4.120.000 |
| 05 | Ormanın Sessizliği Denizin Huzuru | Türkbükü | €3.950.000 |
| 06 | Denize 10 Adım Mesafede Villa | Yalıkavak | €3.500.000 |

Kazıklı'nın görselleri proje görselleştirmesi olduğu için sitede "Visualization" etiketi taşıyor.

## Yeni ilan eklemek

bielinvest.com'daki ilan bağlantısıyla tek komut (Python 3 ve Pillow gerekir):

```bash
python3 scripts/add-listing.py https://bielinvest.com/en/portfoy/<ilan>
```

Script ilanı üç dilde okur, fotoğraflarını EXIF/konum verisi silinmiş olarak `public/properties/<slug>/` altına yazar, metni `content/properties.json`'a ekler ve konutu `content/collection.json`'ın sonuna koyar. Kapak varsayılan olarak ilk fotoğraf; başka biri için `--cover 03.jpg`, görselleştirme ise `--visualization`. Aynı ilan için tekrar çalıştırılırsa metni ve fotoğrafları yeniler.

Bölgesi `content/regions.json`'da varsa haritada o bölgenin iğnesine eklenir (yoksa yeni iğne açılır). Bölge tabloda yoksa konut yine Portföy sayfasında görünür; script haritaya eklemek için ne yapılacağını yazar: bölge merkezinin enlem/boylamı ve üç dildeki adıyla `regions.json`'a bir satır. Haritada yalnızca Bodrum haritasının içindeki bölgeler görünür; İstanbul ya da Kıbrıs için ayrı harita gerekir.

Sonra `npm run build`. Hareketli görüntü (Kling) isteğe bağlı ve ayrıca üretilir; yoksa kart kapak fotoğrafıyla görünür.

## Dosyalar

- `content/collection.json`: sıra, kapak fotoğrafı, görselleştirme etiketi ve danışman bilgisi. Mülk çıkarmak ya da sırayı değiştirmek için burası düzenlenir; eklemek için `scripts/add-listing.py`.
- `content/regions.json`: harita iğnelerinin bölgeleri. Her bölgenin enlem/boylamı (bölge merkezi, mülk adresi değil) ve ilanlarda geçen adları (`match`). Konutlar bölgelerine ilan metnindeki bölge adından otomatik eşleşiyor.
- `content/properties.json`: bielinvest.com'dan alınan TR/EN/RU metinler ve rakamlar. Elle düzenlenmez; script'le yenilenir.
- `public/properties/<slug>/`: fotoğraflar. En fazla 2560 px boyutunda, EXIF ve konum verisi silinmiş halde.
- `scripts/fetch-content.py`: `collection.json`'daki mülklerin metinlerini ve fotoğraflarını bielinvest.com'dan yeniden çeker. Sonuna slug yazılırsa yalnızca o ilanları yeniler.
- `scripts/add-listing.py`: yeni ilan ekler (yukarıda).
- `public/terrain/`: harita verisi. `terrain-desktop.png` (1043×1280) ve `terrain-mobile.png` (522×640) kodlanmış yükseklik ve kıyıya uzaklık taşıyor (R,G: yükseklik ×50, 16 bit; B: denizde kıyıya 0–4 km uzaklık). `poster-*.jpg` haritanın durağan görüntüsü: WebGL yoksa, hareket azaltılmışsa ya da JavaScript çalışmazsa bu görünüyor.
- `scripts/terrain.py`: harita verisini AWS Terrain Tiles'tan (zoom 12) üretir; sınırlar dosyanın başında. numpy, scipy ve Pillow gerekir.

  ```bash
  python3 scripts/terrain.py
  ```
- `scripts/map-posters.cjs`: `out/` klasöründeki siteyi açıp haritanın durağan görüntülerini (masaüstü 1600×1000, mobil 390×844 @2x) çeker. Kamera ya da harita değişince çalıştırılır, sonra yeniden `npm run build`:

  ```bash
  npm run build && NODE_PATH=$(npm root -g) node scripts/map-posters.cjs
  ```
- `public/hero/`: açılış görselinin katmanları. `back` yalnızca gökyüzü, `front` binanın kendisi (saydam kenarlı). Başlık bu ikisinin arasına giriyor, böylece yazı binanın arkasında kalıyor.
- `scripts/hero-layers.py`: bu katmanları bir fotoğraftan üretir. Sadece gökyüzü ayrılıp modellenir; mülkün kendisine dokunulmaz.
  Şu anki katmanlar Göl / One 09 fotoğrafının Real-ESRGAN (realesrgan-x4plus) ile 4 kat büyütülmüş halinden üretildi. Orijinal fotoğraf da verilirse büyütmenin kenarlara eklediği parlak çizgiler orijinalin renk aralığına kırpılır:

  ```bash
  python3 scripts/hero-layers.py gol09_x4.png public/hero public/properties/gol-one-villa-private-beach-golkoy/09.jpg
  ```
  Klasöre `_mask.png` ve `mobile.jpg` de yazılır; sitede kullanılmıyorlar.
- `public/film/<slug>.mp4` ve `.jpg`: konutların hareketli görüntüleri ve ilk kareleri. Her biri `collection.json`'daki `film` fotoğrafından Kling (image-to-video, 5 sn, 1080p) ile üretildi. Portföy sayfasında fare kartın üstündeyken oynuyor ve "ilan fotoğrafından yapay zekâ ile oluşturuldu" notu görünüyor. Yalnızca masaüstünde ve veri tasarrufu kapalıyken yükleniyor.
  Her klip kaynak fotoğrafla karşılaştırıldı; sadece su, yaprak, tekne ve kamera hareket ediyor. 03 (Yalıkavak) klibinde Kling 1,8. saniyeden sonra fotoğrafta olmayan bir çakıl/çim alan uydurduğu için klibin ilk 1,3 saniyesi alındı ve iki kat yavaşlatıldı (ffmpeg `minterpolate`).
- `scripts/encode-film.sh`: bir klibi siteye hazırlar. İleri + geri oynatılarak kesintisiz döngü, ses yok, 1920 px, H.264, meta veriler silinmiş, ayrıca ilk kare jpg:

  ```bash
  scripts/encode-film.sh klip.mp4 <slug> 1920 27
  ```
  Dosya 3 MB'ı geçerse son sayıyı (CRF) 29'a çıkarın.

## Çalıştırma

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` statik siteyi `out/` klasörüne yazar. Bu klasör Vercel, Cloudflare Pages ya da herhangi bir statik barındırmaya olduğu gibi konabilir.

İçeriği yenilemek için (Python 3 ve Pillow gerekir):

```bash
python3 scripts/fetch-content.py
```

## Teknik

Next.js 15 (statik export), Tailwind 4, GSAP ve ScrollTrigger, Lenis, three.js (yalnızca harita). Yazı tipleri npm'den geliyor: Poppins Light, Lora Italic ve Kiril harfler için Montserrat. Palet: lacivert #10263A, kırık beyaz #F7F8F8, mavi #256A9C / #448CC1.

Tüm hareketler tek dosyada: `lib/motion/engine.ts`. Site bunu `components/Motion.tsx` üzerinden, önizleme ise `scripts/preview/entry.ts` üzerinden çalıştırıyor; ikisi aynı kodu kullanıyor. Sayfalar yalnızca `data-` öznitelikleri taşıyor:

- `data-preloader`: ilk ziyarette 000'dan 100'e sayaç, çizilen göz işareti ve yukarı açılan perde. Sayaç açılış görselleri yüklendikçe ilerliyor; oturum başına bir kez gösteriliyor.
- `data-hero`: gökyüzü, başlık ve bina üç katman. Girişte bina yazının önüne yükseliyor, harfler bulanıktan netleşiyor. Fareyle katmanlar farklı derinlikte kayıyor. Kaydırınca sahne sabitleniyor: bina yaklaşıyor, lacivert sis yükseliyor, manifesto kelime kelime yanıyor.
- `data-map`: 3B harita (`lib/map/scene.ts`, three.js). Bölüm yaklaşınca yükleniyor; ekrana sabitlenip kaydırdıkça yukarıdan bakan kamera alçalıyor, kabartma yükseliyor, iğneler tek tek iniyor. Lacivert deniz, kırık beyaz maket kara, eş yükselti çizgileri ve kıyı çizgisi tek bir shader'da. Bir iğneye tıklanınca kamera o bölgeye uçuyor ve cam kartta bölgedeki konutlar listeleniyor (Esc, × ya da kaydırınca kapanıyor; karttan Portföy sayfasına o bölge süzülmüş halde gidiliyor). İğneler `content/regions.json`'dan ve konutların bölgelerinden kendiliğinden oluşuyor; sayılar ilan eklendikçe büyüyor. Mobilde daha hafif model ve kart alttan açılıyor. WebGL yoksa, hareket azaltılmışsa ya da JavaScript çalışmazsa durağan görüntü ve bölge bölge düz liste görünüyor.
- `data-portfolio`: Portföy sayfasındaki bölge/tip süzgeci ve fiyat sıralaması. Seçili bölge adres çubuğunda (`?area=yalikavak`) duruyor, böylece bağlantı paylaşılabiliyor. Fiyatı "iletişime geçin" olanlar sıralamada sona kalıyor.
- `data-marquee`: bölge adlarının kayan bandı. Ekrandayken dönüyor, kaydırma hızıyla hızlanıp yön değiştiriyor.
- `data-fit`: yazıyı ekran genişliğinin belli bir oranına göre ölçekliyor.
- `data-reveal`, `data-fade`, `data-clip`, `data-zoom`, `data-parallax`, `data-count`: bölüm içi girişler.

Hareketi azaltma tercihi açık olan ziyaretçilere hareket gösterilmiyor; JavaScript çalışmazsa sayfa düz HTML olarak okunuyor.

Site içi bağlantılar düz `<a>`; her sayfa tam yükleniyor. Hareket motoru sabitlenen bölümleri sarmalayıp kartların sırasını değiştirdiği için Next'in sayfa içi geçişi bu düğümleri kaldıramıyor.

## Kaynaklar

Harita verisi: AWS Terrain Tiles (Mapzen terrarium). Sitede harita bölümünün altında belirtiliyor:

- Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers;
- SRTM terrain data courtesy of the U.S. Geological Survey;
- Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration.

## Açık işler

- Resmi logo dosyası. Şu an bielinvest.com'daki göz işareti ve Poppins ile yazılmış geçici bir wordmark kullanılıyor.
- İstanbul ve Kıbrıs ilanları gelirse onlar için ayrı harita (şu anki harita yalnızca Bodrum yarımadası ve Güllük Körfezi).
- Yüksek çözünürlüklü fotoğraflar. Sitedeki fotoğraflar en fazla 1366 px; büyük ekranda tam ekran kapak için orijinaller gerekli (en az 3000 px, mümkünse yatay).
- Domain seçilince `metadataBase` ayarlanmalı (paylaşım görselleri için).
