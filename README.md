# BIEL Invest · The Collection

Biel Invest'in en üst segment portföyleri için vitrin sitesi. Az sayıda mülk, her biri tam ekran bir bölüm ve kendi sayfasıyla sunuluyor. Diller: İngilizce, Rusça, Türkçe.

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

## Dosyalar

- `content/collection.json`: sıra, kapak fotoğrafı, görselleştirme etiketi ve danışman bilgisi. Mülk eklemek, çıkarmak ya da sırayı değiştirmek için burası düzenlenir.
- `content/properties.json`: bielinvest.com'dan alınan TR/EN/RU metinler ve rakamlar. Elle düzenlenmez; script'le yenilenir.
- `public/properties/<slug>/`: fotoğraflar. En fazla 2560 px boyutunda, EXIF ve konum verisi silinmiş halde.
- `scripts/fetch-content.py`: `collection.json`'daki mülklerin metinlerini ve fotoğraflarını bielinvest.com'dan yeniden çeker.
- `public/hero/`: açılış görselinin katmanları. `back` yalnızca gökyüzü, `front` binanın kendisi (saydam kenarlı). Başlık bu ikisinin arasına giriyor, böylece yazı binanın arkasında kalıyor.
- `scripts/hero-layers.py`: bu katmanları bir fotoğraftan üretir. Sadece gökyüzü ayrılıp modellenir; mülkün kendisine dokunulmaz.
  Şu anki katmanlar Göl / One 09 fotoğrafının Real-ESRGAN (realesrgan-x4plus) ile 4 kat büyütülmüş halinden üretildi. Orijinal fotoğraf da verilirse büyütmenin kenarlara eklediği parlak çizgiler orijinalin renk aralığına kırpılır:

  ```bash
  python3 scripts/hero-layers.py gol09_x4.png public/hero public/properties/gol-one-villa-private-beach-golkoy/09.jpg
  ```
  Klasöre `_mask.png` ve `mobile.jpg` de yazılır; sitede kullanılmıyorlar.
- `public/film/<slug>.mp4` ve `.jpg`: koleksiyon sahnesindeki hareketli görüntüler ve ilk kareleri. Her biri `collection.json`'daki `film` fotoğrafından Kling (image-to-video, 5 sn, 1080p) ile üretildi. Sahnede "ilan fotoğrafından yapay zekâ ile oluşturuldu" notu görünüyor. Yalnızca masaüstünde ve veri tasarrufu kapalıyken, sahne görünürken yükleniyor; mobilde ilk kare duruyor.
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

Next.js 15 (statik export), Tailwind 4, GSAP ve ScrollTrigger, Lenis. Yazı tipleri npm'den geliyor: Poppins Light, Lora Italic ve Kiril harfler için Montserrat. Palet: lacivert #10263A, kırık beyaz #F7F8F8, mavi #256A9C / #448CC1.

Tüm hareketler tek dosyada: `lib/motion/engine.ts`. Site bunu `components/Motion.tsx` üzerinden, önizleme ise `scripts/preview/entry.ts` üzerinden çalıştırıyor; ikisi aynı kodu kullanıyor. Sayfalar yalnızca `data-` öznitelikleri taşıyor:

- `data-preloader`: ilk ziyarette 000'dan 100'e sayaç, çizilen göz işareti ve yukarı açılan perde. Sayaç açılış görselleri yüklendikçe ilerliyor; oturum başına bir kez gösteriliyor.
- `data-hero`: gökyüzü, başlık ve bina üç katman. Girişte bina yazının önüne yükseliyor, harfler bulanıktan netleşiyor. Fareyle katmanlar farklı derinlikte kayıyor. Kaydırınca sahne sabitleniyor: bina yaklaşıyor, lacivert sis yükseliyor, manifesto kelime kelime yanıyor.
- `data-scene`: koleksiyon sahnesi. Bölüm ekrana sabitleniyor; her konut sırayla tam ekrana geliyor. Bir sonraki fotoğraf ortadan açılan bir pencereyle içeri giriyor, öncekisi yaklaşıp kararıyor. Soldaki 01–06 dizini (tıklanınca o konuta kayıyor), sağ üstteki sayaç, cam karttaki oda / m² / fiyat değerleri ve konut adı kelime kelime yukarı yuvarlanarak değişiyor. Mobilde dizin yerine üstte altı ilerleme çizgisi var. Erişilebilir sürümü aynı bölümdeki düz liste: ekran okuyucular ve klavye onu kullanıyor, hareket kapalıysa ya da JavaScript yoksa görünen de o.
- `data-marquee`: bölge adlarının kayan bandı. Ekrandayken dönüyor, kaydırma hızıyla hızlanıp yön değiştiriyor.
- `data-fit`: yazıyı ekran genişliğinin belli bir oranına göre ölçekliyor.
- `data-reveal`, `data-fade`, `data-clip`, `data-zoom`, `data-parallax`, `data-count`: bölüm içi girişler.

Hareketi azaltma tercihi açık olan ziyaretçilere hareket gösterilmiyor; JavaScript çalışmazsa sayfa düz HTML olarak okunuyor.

## Açık işler

- Resmi logo dosyası. Şu an bielinvest.com'daki göz işareti ve Poppins ile yazılmış geçici bir wordmark kullanılıyor.
- Yüksek çözünürlüklü fotoğraflar. Sitedeki fotoğraflar en fazla 1366 px; büyük ekranda tam ekran kapak için orijinaller gerekli (en az 3000 px, mümkünse yatay).
- Domain seçilince `metadataBase` ayarlanmalı (paylaşım görselleri için).
