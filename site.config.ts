/**
 * Yeni firma için değişecek tek ayar dosyası.
 * Metinler ve projeler: content/ klasörü. Görseller: public/home, public/brand, public/projects, public/opening.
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
    paper: "#e4e7e6",
    ink: "#1c1f20",
    muted: "#4d5456",
    line: "#b4b9b8",
    accent: "#c92d18", // yazıda da okunur kontrast
    onAccent: "#ffffff",
  },

  fonts: {
    /** public/fonts içindeki dosyalar; unicode aralığı kullanılmayan dosyanın inmesini engeller */
    files: [
      { family: "Hanken Grotesk", src: "/fonts/hanken-latin.woff2", weight: "100 900", stretch: "100%", range: "U+0000-00FF,U+2000-206F,U+20AC,U+2190-2193,U+2212", preload: true },
      { family: "Hanken Grotesk", src: "/fonts/hanken-turkish.woff2", weight: "100 900", stretch: "100%", range: "U+011E,U+011F,U+0130,U+0131,U+015E,U+015F", preload: true },
    ],
    display: { family: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif", weight: 300, stretch: "100%", spacing: "-0.045em" },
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
     * açılış filmi: public/opening içindeki kareler (d000… bilgisayar, t000… telefon).
     * İlk "join" karede dilimler birleşir, sonra kamera bahçeden salona yürür ve duvardaki tablonun önünde durur.
     * hold: kameranın salonda durduğu kare. picture: son karede tablonun ekrana oranı (en, boy).
     */
    film: {
      desktop: { frames: 73, join: 13, hold: 60, picture: [0.566, 0.673] },
      phone: { frames: 61, join: 13, hold: 50, picture: [0.741, 0.249] },
    },
    /** tam ekran projeler; resimleri public/home/<proje>.webp. İlki salonun duvarındaki tablodur */
    projects: ["koy-evi", "tas-ev", "yamac-evleri"],
    /** public/photos içindeki gerçek fotoğraflar */
    materials: ["merdiven", "ceviz", "begonvil", "yol", "koy"],
    end: "gece",
  },
};

export type PageKey = keyof typeof site.pages;
