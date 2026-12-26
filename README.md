# İnşaat firması site şablonu

Demo: **Revakta Yapı** (hayali). Sayfa kaydırıldıkça bir bina çizimden yapıya dönüşür.
Next.js statik çıktı, Three.js, GSAP ve Lenis.

| Ne | Nerede |
|---|---|
| Firma adı, renkler, yazı tipi, sayfa adresleri, menü, iletişim, sahne seçimi, noindex | `site.config.ts` |
| Metinler | `content/tr.json`, `content/en.json` |
| Projeler, Hakkımızda, İletişim sayfaları | `components/Pages.tsx` |
| Projelerin metinleri | `content/projects.json` |
| Projelerin binaları, malzemesi, kamerası | `lib/three/projects.ts`, görseller `npm run projects` ile üretilir |
| Ana binanın cephesi (harf dizileriyle) ve odaları | `lib/three/facade.ts`, `lib/three/interior.ts` |
| 3D sahneler (her biri ayrı modül) | `lib/three/scenes/` |
| Binanın ölçüleri ve parçaları | `lib/three/building.ts` |
| Sabit görseller | `public/stills/`, `npm run stills` ile üretilir |

```bash
npm install
npm run dev
```

Sahne, malzeme ya da kamera değişince sabit görselleri yenileyin (Playwright gerekir):

```bash
npm run projects && npm run build && npm run stills && npm run build && npm run share && npm run build
```

`npm run share` paylaşım görsellerini (`public/share-<dil>.jpg`) üretir.

Yazı tipi Archivo, SIL Open Font License 1.1 (`public/fonts/OFL.txt`). Dışarıdan 3D model, doku ya da fotoğraf kullanılmadı.

## Performans

- Metin ve ilk görsel 3D'yi beklemez. 3D, sayfa yüklendikten sonra küçük adımlarla hazırlanır; gölgelendiriciler arka planda derlenir.
- Kare hızı düşerse çözünürlük kademeli iner, yine yetmezse sayfa sabit görsellere geçer (`lib/three/stage.ts`, `measure`).
- Telefonda dokular ve proje görselleri küçüktür, gölgeler iki karede bir yenilenir.
- WebGL yoksa, cihaz zayıfsa, veri tasarrufu ya da "hareketi azalt" açıksa sayfa sabit görsellerle açılır.

## Bu şablondan yeni firma sitesi nasıl yapılır

1. **Kopyalayın.** Bu depoyu yeni bir depoya kopyalayın, `npm install` ve `npm run dev` çalıştırın. Gerçek müşteri bilgisi girecekseniz depoyu özel (private) yapın.
2. **`site.config.ts` dosyasını doldurun.** Firma adı, renkler, yazı tipi, menü, sayfa adresleri, iletişim. `scene` altındaki `skin` ana binanın cephesini değiştirir: `concrete`, `brick`, `travertine`, `plaster`.
3. **Metinleri yazın.** `content/tr.json` ve `content/en.json`. İki dosyada da aynı alanlar olmalı. Slogan, açıklama, sahne metinleri, Hakkımızda ve İletişim burada. Firma adı `description` ve `aboutPage` metinlerinde de geçer, onları da değiştirin.
4. **Projeleri girin.** `content/projects.json`: ad, tür, kısa metin, iki paragraf, iki görsel altı yazısı. `slug` sayfa adresidir. Ana sayfadaki galeri ilk üç projeyi gösterir.
5. **Proje görsellerini hazırlayın.** İki yol var:
   - 3D: `lib/three/projects.ts` içinde aynı `slug` ile kat planını, cephe harflerini, malzemeyi ve kamerayı yazın, `npm run projects` çalıştırın.
   - Gerçek fotoğraf: `public/projects/` içine 4:3 webp koyun (`<slug>.webp`, `<slug>-2.webp`, `<slug>-3.webp`, 1600×1200; her birinin `-small.webp` hali 1200×900). Proje sayfası kat, yükseklik, alan ve cephe çizimini modelden aldığı için fotoğraf kullanırken de `lib/three/projects.ts` içinde kayıt gerekir. `npm run projects` fotoğrafların üzerine yazar, çalıştırmayın.
6. **Ana binayı değiştirin (isteğe bağlı).** Ölçüler `lib/three/building.ts`, cephe `lib/three/facade.ts`, odalar `lib/three/interior.ts`. Sahne çıkarmak ya da sırasını değiştirmek için `site.config.ts` içindeki `story` listesi yeter. Yeni sahne: `lib/three/scenes/` içine modül ekleyin, `scenes/index.ts` ve `lib/story.ts` içine yazın, metnini `content/` dosyalarına ekleyin.
7. **Görselleri yenileyin.** Yukarıdaki uzun komut; `public/favicon.svg` dosyasını da değiştirin.
8. **Demo izlerini kaldırın.** `content/*.json` içindeki `demo`, `sampleContact`, Projeler ve Hakkımızda girişlerindeki "hayali" ve "kurgulandı" ifadeleri, `contactPage` form notları. Form yalnızca görüntüdür: gerçek sitede bir form servisine bağlayın (`components/Pages.tsx`, `lib/motion/engine.ts` içindeki `demoForm`).
9. **Yayına alın.** `wrangler.jsonc` içindeki `name` alanını, `site.config.ts` içindeki `url` alanını değiştirin. Site hazır olunca `indexable: true` yapın; arama motorlarına ancak o zaman açılır.

## Yayın (Cloudflare Workers, statik dosyalar)

Depo Cloudflare'e bağlanır, her gönderimde site yeniden kurulur. Panelde: Workers & Pages → Create application → GitHub → depo.

| Ayar | Değer |
|---|---|
| Project name | `wrangler.jsonc` içindeki `name` ile aynı |
| Production branch | yayınlanacak dal |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Önbellek ve güvenlik başlıkları `public/_headers` dosyasındadır. Yerelde Cloudflare sunucusuyla denemek için `npm run build && npm run preview`. Depoya şifre ya da API anahtarı koymayın; bu kurulum için gerekmez.
