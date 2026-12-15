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

Tüm hareketler `components/Motion.tsx` içinde. Sayfalar yalnızca `data-reveal`, `data-fade`, `data-clip`, `data-zoom`, `data-parallax` ve `data-count` özniteliklerini taşıyor. Hareketi azaltma tercihi açık olan ziyaretçilere hareket gösterilmiyor.

## Açık işler

- Resmi logo dosyası. Şu an bielinvest.com'daki göz işareti ve Poppins ile yazılmış geçici bir wordmark kullanılıyor.
- Yüksek çözünürlüklü fotoğraflar. Sitedeki fotoğraflar en fazla 1366 px; büyük ekranda tam ekran kapak için orijinaller gerekli (en az 3000 px, mümkünse yatay).
- Domain seçilince `metadataBase` ayarlanmalı (paylaşım görselleri için).
