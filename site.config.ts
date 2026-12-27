/**
 * Yeni firma için değişecek tek ayar dosyası.
 * Metinler ve projeler: content/ klasörü. Görseller: public/photos, public/brand, public/projects, public/dunya.
 */
export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];

export const site = {
  name: "Revakta Yapı",
  /** logo: yan yana kemerler (components/Mark.tsx). Genişlikler soldan sağa; sonuncusu vurgu renginde */
  logo: { word: "Revakta", arches: [9, 14, 21, 31] },
  /** yayın adresi: sitemap, canonical ve paylaşım görseli için */
  url: "https://example.com",
  defaultLocale: "tr" as Locale,
  /** demo sitede false; gerçek firmada true yapın, arama motorlarına açılır */
  indexable: false,

  colors: {
    paper: "#181310", // zemin: akşam, sıcak koyu
    ink: "#efe5d8", // yazı: kireç
    muted: "#b5a595",
    line: "#43382f",
    accent: "#c92d18",
    onAccent: "#ffffff",
  },

  fonts: {
    /** public/fonts içindeki dosyalar; unicode aralığı kullanılmayan dosyanın inmesini engeller */
    files: [
      { family: "Marcellus", src: "/fonts/marcellus-latin.woff2", weight: "400", stretch: "100%", range: "U+0000-00FF,U+0131,U+2000-206F,U+20AC", preload: true },
      { family: "Marcellus", src: "/fonts/marcellus-turkish.woff2", weight: "400", stretch: "100%", range: "U+011E,U+011F,U+0130,U+015E,U+015F", preload: true },
      { family: "Hanken Grotesk", src: "/fonts/hanken-latin.woff2", weight: "100 900", stretch: "100%", range: "U+0000-00FF,U+2000-206F,U+20AC,U+2190-2193,U+2212", preload: true },
      { family: "Hanken Grotesk", src: "/fonts/hanken-turkish.woff2", weight: "100 900", stretch: "100%", range: "U+011E,U+011F,U+0130,U+0131,U+015E,U+015F", preload: true },
    ],
    display: { family: "Marcellus, Optima, Georgia, serif", weight: 400, stretch: "100%", spacing: "-0.022em" },
    text: { family: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif", weight: 400 },
  },

  /** sayfa adresleri, dile göre */
  pages: {
    projects: { tr: "projeler", en: "projects" },
    brand: { tr: "marka", en: "brand" },
    about: { tr: "hakkimizda", en: "about" },
    contact: { tr: "iletisim", en: "contact" },
  },
  /** menü sırası; etiketler content/<dil>.json içinde "menu" altında */
  menu: ["projects", "brand", "about", "contact"] as ("projects" | "brand" | "about" | "contact")[],

  /** örnek iletişim bilgisi: gerçek değildir */
  contact: { email: "ornek@example.com", phone: "+90 000 000 00 00" },

  /** ana sayfa görselleri; metinleri content/<dil>.json içinde "home" altında, aynı sırayla */
  home: {
    /**
     * ilk ekran, 3B koy: public/dunya (scripts/dunya çizer), evlerin metinleri content/collection.json, soldan sağa aynı sırayla.
     * first: önce hangi evin önünde durulur (0'dan sayılır); opens: kaydırınca katları açılan ev
     */
    bay: { first: 3, opens: "koy" },
  },
};

export type PageKey = keyof typeof site.pages;
