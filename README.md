# İnşaat firması site şablonu

Demo: **Revakta Yapı** (hayali), "Gölgesi olan evler." Ana sayfa tarayıcıda canlı çizilen 3B bir koydur: kaydırdıkça kamera sudan kıyıya uçar, yana sürükleyince evden eve geçer, Koy Evi kat kat açılır, sonda boş arsanın üzerine bir ev çizilir. Arada okunacak düz bir sayfa vardır.
Next.js statik çıktı, GSAP, Lenis ve kütüphanesiz WebGL2. Işık Blender'da önceden hesaplanır, tarayıcı yalnızca gösterir.

| Ne | Nerede |
|---|---|
| Firma adı, logo kemerleri, renkler, yazı tipi, sayfa adresleri, menü, iletişim, ana sayfa görselleri, noindex | `site.config.ts` |
| Metinler | `content/tr.json`, `content/en.json` |
| Projeler (metin, kat, yükseklik, alan) | `content/projects.json` |
| Logo | `components/Mark.tsx`, `public/favicon.svg` |
| Ana sayfa, marka kılavuzu, diğer sayfalar | `components/Home.tsx`, `components/Brand.tsx`, `components/Pages.tsx` |
| 3B koy: bölümler, kamera, çizim | `components/Bay.tsx`, `lib/motion/bay.ts`, `lib/motion/bay-shaders.ts` |
| Koydaki evlerin metinleri, soldan sağa | `content/collection.json` |
| Görseller | `public/photos/` (gerçek fotoğraflar), `public/brand/`, `public/dunya/`, `public/projects/` |
| 3B koyun evleri, arazisi, ışığı | `scripts/dunya/` |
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
- **3B koy:** `scripts/dunya/evler.py` evleri kutulardan kurar, `dunya.py` araziyi, iskeleyi ve bitkileri ekleyip geometriyi yazar ve ışığı pişirir, `doku.py` dokuları küçültüp hepsini `public/dunya/` içine koyar. Yeni ev: `evler.py` içine bir işlev, `dunya.py` içindeki `YER` listesine bir satır, `content/collection.json` içine metni.
- **Hareketsiz görseller:** site çalışırken `scripts/dunya/kare.cjs`, koyun kendi görüntüsünden `public/dunya/ilk*.webp` ve `ev-*.webp` dosyalarını çeker.
- **Renk tonu:** proje görsellerinin ortak tonu `scripts/marka/ton.py`.
- **Tam ekran görseller:** `scripts/marka/film-gun.py` evi günün saatine göre aydınlatıp çizer, `yuru.py` kamera yolunu verir.
- **Paylaşım görselleri:** `npm run build && npm run share && npm run build`

Yazı tipleri Marcellus (başlık) ve Hanken Grotesk (metin), ikisi de SIL Open Font License 1.1 (`public/fonts/OFL-*.txt`).

## Performans

- Metin ve sabit ilk görsel hemen gelir; 3B hazır olunca üzerine yumuşakça açılır.
- Telefona yarı boy dokular ve daha az yaprak gider. Yalnızca görünen bitkiler çizilir; 3B, üstü düz sayfayla örtülünce durur.
- Cihaz yetişemezse önce piksel sayısı düşer, sonra yansıma kapanır, en son sabit görsellere geçilir. Veri tasarrufu ya da "hareketi azalt" açıksa 3B hiç inmez.

## Bu şablondan yeni firma sitesi nasıl yapılır

1. **Kopyalayın.** Bu depoyu yeni bir depoya kopyalayın. Gerçek müşteri bilgisi girecekseniz depoyu özel (private) yapın.
2. **`site.config.ts` dosyasını doldurun.**
3. **Metinleri yazın.** `content/tr.json` ve `content/en.json`; iki dosyada da aynı alanlar olmalı.
4. **Projeleri girin.** `content/projects.json`; `slug` sayfa adresidir. Görseller `public/projects/` içinde 4:3 webp: `<slug>.webp`, `<slug>-2.webp`, `<slug>-3.webp` (1600×1200) ve her birinin `-small.webp` hali (1200×900).
5. **Markayı değiştirin.** Logo, slogan, `public/brand/`, `public/photos/` ve `public/dunya/` bu demoya aittir. Ev, yüzey ve manzara fotoğrafları kullanım izni olanlarla değiştirilmelidir.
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
