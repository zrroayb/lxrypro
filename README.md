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
