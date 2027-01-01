# İnşaat firması site şablonu

Demo: **Revakta Yapı** (hayali), "Gölgesi olan evler." Site önce firmayı anlatır: site açılınca bir aile evine yürür, kapıdan girer, kamera yükselip koyu gösterir. Ardından dört resimle ne inşa ettiği gelir. Yedi evin sergisi bunun sonucudur; altında revak, malzeme duvarı ve iletişim vardır. Telefonda "Bize yazın" düğmesi hep elin altındadır.

Site ziyaretçinin saatine göre sabah, öğle, akşam ya da gece görünür; vakitlerin kaçta başladığı ve renkleri `site.config.ts` içinde (`hours`, `colors`). Başlıktaki düğmeyle elle de seçilir ve hatırlanır; altında nokta olan (o anki vakit) seçilirse site yine saate uyar. Çizimler iki ışıktadır: gün batımı ve ay ışığı. Akşam ikisini birlikte kullanır; sabah ve öğle, gündüz çizimlerinin renk ayarıdır (`app/globals.css`, `--sun`, `--air`).
Next.js statik çıktı, GSAP ve Lenis. Açılış, Blender'da önceden çizilmiş karelerdir; ziyaretçinin cihazında 3D çalışmaz.

| Ne | Nerede |
|---|---|
| Firma adı, logo kemerleri, renkler, yazı tipi, sayfa adresleri, menü, iletişim, ana sayfa görselleri, noindex | `site.config.ts` |
| Metinler | `content/tr.json`, `content/en.json` |
| Google'da çıkan başlık ve açıklamalar | aynı dosyalarda `search`; firma ve ev bilgileri `lib/seo.ts` |
| Güvenlik ve önbellek kuralları | `public/_headers` (Cloudflare uygular, GitHub Pages uygulamaz) |
| Denemeler | `npm run build && npm run check`; her gönderimde `.github/workflows/check.yml` |
| Evler: ad, durum (`sale`, `building`, `done`), kat, alan | `content/collection.json` |
| Fotoğraflı evlerin uzun metni | `content/projects.json` |
| Kat planları | `content/plans.json`; `python3 scripts/marka/plan.py` çizer, oda adları `content/<dil>.json` içinde `plan` |
| Bağlantı atınca çıkan resimler | `public/share-*.jpg`; `npm run build && npm run share && npm run build` |
| Telefon, WhatsApp, e-posta | `site.config.ts` (`contact`); düğmeler `components/Reach.tsx` |
| Kişisel veri (KVKK) ve çerez metinleri | firma bilgileri `site.config.ts` (`legal`), metinler `content/<dil>.json` (`legal`), sayfalar `components/Legal.tsx` |
| Logo | `components/Mark.tsx`, `public/favicon.svg` |
| Ana sayfa, marka kılavuzu, diğer sayfalar | `components/Home.tsx`, `components/Brand.tsx`, `components/Pages.tsx` |
| Açılış, drone filmi | `lib/motion/film.ts`, `components/Rise.tsx`; `public/acilis/`: film (geniş ve telefon), ilk kare, son karenin gündüz, akşam ve gece hali |
| İşlerimiz | `components/Work.tsx` |
| Maket sergisi | `lib/motion/show.ts`, `components/Showroom.tsx` |
| Kemerlerden geçiş (revak) | `lib/motion/gate.ts`, `components/Gate.tsx` |
| Malzeme duvarı | `lib/motion/wall.ts` |
| Karelerin bellekte tutulması | `lib/motion/frames.ts` |
| Proje kapağından eve yürüyüş: tek kaydırma yeter, film kendi gider | `lib/motion/walk.ts`; hangi projede olduğu `site.config.ts` (`walks`), düğmenin adı `content` (`walkIn`) |
| Proje sayfasında dönen maket | `lib/motion/turn.ts` |
| Gündüz ile gecenin yan yana durduğu görsel | `lib/motion/daynight.ts`, `components/DayNight.tsx` |
| Günün vakitleri, renkleri, düğmesi | `site.config.ts` (`hours`, `colors`), `lib/hours.ts`, `components/Hours.tsx`, `lib/motion/engine.ts` (`hourSwitch`) |
| Görseller | `public/home/`, `public/photos/` (gerçek fotoğraflar), `public/brand/`, `public/koleksiyon/`, `public/projects/`, `public/insaat/`, `public/acilis/` |
| Marka parçalarının baskıları ve 3D sahneleri | `scripts/marka/` |
| 3D ev, render | `scripts/render/` |
| Dış malzemelerin lisansları | `scripts/render/KAYNAKLAR.md` |

```bash
npm install
npm run dev
```

## Görselleri yeniden çizmek

Blender `pip install bpy` ile gelir; ara dosyalar `RENDER_DIR` klasöründe durur. Betiklerin içindeki klasör yolları size göre düzeltilmelidir.

- **Marka parçaları:** `scripts/marka/bas.cjs` baskıları, `sahne.py` pano, dosya, anahtar ve numune kutusunu çizer, `pak.py` küçültür.
- **Maket sergisi:** `scripts/marka/maket.py` evleri kurar ve döndürerek çizer, `vitrin.py` kareleri `public/koleksiyon/` içine koyar; metinler `content/collection.json`, hareket `lib/motion/show.ts`.
- **Açılış:** aile çekimi Kling ile yapıldı (ilk kareyi `aile.py` hazırlar), drone yükselişi kendi sahnemizden: `film-gun.py` çizer, `yol.py` bahçe yolunu kurar. `yuru.py` yürüyenleri kendi net karemize yerleştirir (ara kareler RIFE, MIT). Yükselişin kamera yolu `drone.py` içindedir. `kisi.py` yürüyenleri çekimden ayırıp iki kat netleştirir (`netlestir.py`, Real-ESRGAN). `filmpak.py` hepsini tek filmde birleştirir; film 2560×1440, üstüne oturan son görüntü 3840×2160. Aile hayalidir.
- **Revak:** `scripts/marka/revak.py` kemerli duvarı saydam karelerle çizer, `revakpak.py` `public/koleksiyon/kemer…` klasörlerine koyar; arkadaki manzara `site.config.ts` içinde `home.gate.view`.
- **Gece:** maketlerde `maket.py … ay`, proje görsellerinde `film-gun.py` içindeki `ay` ayarı, duvarda `duvar.py … gece`.
- **Fotoğraf duvarı:** `scripts/marka/duvar.py`; bütün görsellerin ortak renk tonu `ton.py`.
- **Tam ekran görseller:** `scripts/marka/film-gun.py` evi günün saatine göre aydınlatıp çizer, `yuru.py` kamera yolunu verir.
- **Avlulu, Revaklı, Bağ ve Teras evleri:** `scripts/marka/ev.py` bu evleri maketteki ölçülerle gerçek yüzey, eşya, bahçe ve koy içinde çizer; `evkare.py` hem proje görsellerinin hem kapaktan yürüyüşlerin çekim listesini verir.
- **Eve yürüyüş:** `yuruyus.py` kamera yolunu `VARYANT` olarak verir, `film-gun.py` çizer, `yurpak.py` ara kareleri tamamlayıp `public/koleksiyon/yuru*.mp4` filmlerini yapar.
- **Paylaşım görselleri:** `npm run build && npm run share && npm run build`

Yazı tipleri Marcellus (başlık) ve Hanken Grotesk (metin), ikisi de SIL Open Font License 1.1 (`public/fonts/OFL-*.txt`).

## Performans

- Metin ve ilk görsel açılış karelerini beklemez. Kareler seyrekten sıkıya iner; yalnızca bulunulan yerin çevresindekiler bellekte açık durur.
- Telefon için ayrı, dikey kareler ve küçük görseller vardır.
- Cihaz zayıfsa, veri tasarrufu ya da "hareketi azalt" açıksa ilk ekran sabit durur, kareler hiç inmez.

## Demo linki (GitHub Pages)

`node scripts/pages.cjs <hesap> <depo> <boş klasör>` siteyi alt klasöre göre derler; çıkan klasör `gh-pages` dalına gönderilir. Depo ayarlarında Settings > Pages altında dal olarak `gh-pages` seçilidir.

## Bu şablondan yeni firma sitesi nasıl yapılır

1. **Kopyalayın.** Bu depoyu yeni bir depoya kopyalayın. Gerçek müşteri bilgisi girecekseniz depoyu özel (private) yapın.
2. **`site.config.ts` dosyasını doldurun.**
3. **Metinleri yazın.** `content/tr.json` ve `content/en.json`; iki dosyada da aynı alanlar olmalı.
4. **Projeleri girin.** `content/projects.json`; `slug` sayfa adresidir. Görseller `public/projects/` içinde 4:3 webp: `<slug>.webp`, `<slug>-2.webp`, `<slug>-3.webp`, `<slug>-4.webp` (1600×1200) ve her birinin `-small.webp` hali (1200×900). Gece hâlleri aynı adla `-gece.webp` ve `-gece-small.webp`; gecesi yoksa gündüz dosyasını bu adla kopyalayın.
5. **Markayı değiştirin.** Logo, slogan, `public/brand/`, `public/photos/` ve `public/koleksiyon/` bu demoya aittir. Ev, yüzey ve manzara fotoğrafları kullanım izni olanlarla değiştirilmelidir.
6. **Demo izlerini kaldırın.** `demo`, `sampleContact`, "hayali" ve "kurgulandı" ifadeleri, form notları. Form yalnızca görüntüdür; gerçek sitede bir form servisine bağlayın.
7. **Yasal metinleri tamamlayın.** `site.config.ts` içinde `legal` alanlarını doldurun; gerçek iletişim açılınca boş alanla site kurulmaz. Form bir servise bağlanınca `formHost` o servisi ve ülkesini yazar; veri yurt dışında duruyorsa KVKK madde 9 için standart sözleşme gerekir. Site sayaç, harita, video ya da reklam kodu eklenene kadar çerezsizdir; eklenirse `cookies` metni değişir ve izin gerekiyorsa önce izin penceresi yapılır (`npm run check` haber verir). Metinler avukat onayından geçmemiştir, yayından önce firmanın avukatı okumalıdır.
8. **Yayına alın.** `wrangler.jsonc` içindeki `name`, `site.config.ts` içindeki `url`. Site hazır olunca `indexable: true` yapın.

## Yayın (Cloudflare Workers, statik dosyalar)

Depo Cloudflare'e bağlanır, her gönderimde site yeniden kurulur. Panelde: Workers & Pages → Create application → GitHub → depo.

| Ayar | Değer |
|---|---|
| Project name | `wrangler.jsonc` içindeki `name` ile aynı |
| Production branch | yayınlanacak dal |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Önbellek ve güvenlik başlıkları `public/_headers` dosyasındadır. Yerelde Cloudflare sunucusuyla denemek için `npm run build && npm run preview`. Depoya şifre ya da API anahtarı koymayın; bu kurulum için gerekmez.
