# İnşaat firması site şablonu

Demo: **Revakta Yapı** (hayali). Sayfa kaydırıldıkça bir bina çizimden yapıya dönüşür.
Next.js statik çıktı, Three.js, GSAP ve Lenis.

| Ne | Nerede |
|---|---|
| Firma adı, renkler, yazı tipi, menü, iletişim, sahne seçimi, noindex | `site.config.ts` |
| Metinler | `content/tr.json`, `content/en.json` |
| 3D sahneler (her biri ayrı modül) | `lib/three/scenes/` |
| Binanın ölçüleri ve parçaları | `lib/three/building.ts` |
| Sabit görseller | `public/stills/`, `npm run stills` ile üretilir |

```bash
npm install
npm run dev
```

Sahne, malzeme ya da kamera değişince sabit görselleri yenileyin (Playwright gerekir):

```bash
npm run build && npm run stills && npm run build
```

Yazı tipi Archivo, SIL Open Font License 1.1 (`public/fonts/OFL.txt`). Dışarıdan 3D model, doku ya da fotoğraf kullanılmadı.
