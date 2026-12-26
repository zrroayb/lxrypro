# İnşaat firması site şablonu

Demo: **Revakta Yapı** (hayali). Sayfa kaydırıldıkça Bodrum'da bir ev boş arsadan kurulur, kesiti açılır, içine girilir ve akşam ışığında biter.
Next.js statik çıktı, GSAP ve Lenis. Film, Blender'da önceden çizilmiş karelerdir; ziyaretçinin cihazında 3D çalışmaz.

| Ne | Nerede |
|---|---|
| Firma adı, renkler, yazı tipi, sayfa adresleri, menü, iletişim, sahne sırası, noindex | `site.config.ts` |
| Metinler | `content/tr.json`, `content/en.json` |
| Projeler (metin, kat, yükseklik, alan) | `content/projects.json` |
| Sayfalar | `components/Pages.tsx` |
| Film ile kaydırma arasındaki bağ, yazıların zamanı | `lib/story.ts` |
| Film oynatıcısı | `lib/motion/film.ts` |
| Film kareleri ve sabit görseller | `public/film/`, `public/stills/`, `public/projects/` (betikle üretilir) |
| 3D ev, kamera, render | `scripts/render/` |
| Dış malzemelerin lisansları | `scripts/render/KAYNAKLAR.md` |

```bash
npm install
npm run dev
```

## Filmi yeniden çizmek

`scripts/render/` içinde: `house.json` evin parçaları, `scene.py` malzeme ve çevre, `film.py` zaman çizelgesi ve kamera, `yuzey.py` ve `manzara.py` fotoğraftan yüzey ve arka plan, `download.py` dış modeller, `paket.py` kareleri siteye koyar. Blender `pip install bpy` ile gelir; ara dosyalar `RENDER_DIR` klasöründe durur. Kareler çizildikten sonra:

```bash
python scripts/render/paket.py <klasör> && npm run build && npm run share && npm run build
```

Yazı tipi Archivo, SIL Open Font License 1.1 (`public/fonts/OFL.txt`).

## Performans

- Metin ve ilk görsel filmi beklemez. Kareler seyrekten sıkıya, ziyaretçinin bulunduğu yere yakın olandan başlayarak iner.
- Yalnızca bulunulan yerin çevresindeki kareler bellekte açık durur.
- Telefon için ayrı, dikey bir film vardır.
- Cihaz zayıfsa, veri tasarrufu ya da "hareketi azalt" açıksa sayfa sabit görsellerle açılır.

## Bu şablondan yeni firma sitesi nasıl yapılır

1. **Kopyalayın.** Bu depoyu yeni bir depoya kopyalayın. Gerçek müşteri bilgisi girecekseniz depoyu özel (private) yapın.
2. **`site.config.ts` dosyasını doldurun.**
3. **Metinleri yazın.** `content/tr.json` ve `content/en.json`; iki dosyada da aynı alanlar olmalı.
4. **Projeleri girin.** `content/projects.json`; `slug` sayfa adresidir. Görseller `public/projects/` içinde 4:3 webp: `<slug>.webp`, `<slug>-2.webp`, `<slug>-3.webp` (1600×1200) ve her birinin `-small.webp` hali (1200×900). Salon duvarındaki üç resim filmin içindedir, projeler değişirse o kareler yeniden çizilir.
5. **Evi değiştirin (isteğe bağlı).** Ev, yüzeyler ve manzara bu demoya aittir; yüzey ve manzara fotoğrafları kullanım izni olanlarla değiştirilmelidir.
6. **Demo izlerini kaldırın.** `demo`, `sampleContact`, "hayali" ve "kurgulandı" ifadeleri, form notları. Form yalnızca görüntüdür; gerçek sitede bir form servisine bağlayın.
7. **Yayına alın.** `wrangler.jsonc` içindeki `name`, `site.config.ts` içindeki `url`. Site hazır olunca `indexable: true` yapın.

## Yayın (Cloudflare Workers, statik dosyalar)

Depo Cloudflare'e bağlanır, her gönderimde site yeniden kurulur. Panelde: Workers & Pages → Create application → GitHub → depo.

| Ayar | Değer |
|---|---|
| Project name | `wrangler.jsonc` içindeki `name` ile aynı |
| Production branch | yayınlanacak dal |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Önbellek ve güvenlik başlıkları `public/_headers` dosyasındadır. Yerelde Cloudflare sunucusuyla denemek için `npm run build && npm run preview`. Depoya şifre ya da API anahtarı koymayın; bu kurulum için gerekmez.
