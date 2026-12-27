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
      { family: "Archivo", src: "/fonts/archivo-latin.woff2", weight: "100 900", stretch: "62% 125%", range: "U+0000-00FF,U+0131,U+2000-206F,U+20AC,U+2190-2193,U+2212", preload: true },
      { family: "Archivo", src: "/fonts/archivo-turkish.woff2", weight: "100 900", stretch: "62% 125%", range: "U+011E,U+011F,U+0130,U+015E,U+015F,U+20BA", preload: true },
    ],
    display: { family: "Archivo, Arial, sans-serif", weight: 600, stretch: "88%", spacing: "-0.035em" },
    text: { family: "Archivo, Arial, sans-serif", weight: 400 },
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
    /** ilk ekrandaki dar kemerler (dosya adı sonuna -arch eklenir); en geniş kemerde açılış filmi durur */
    arches: ["m-tas", "m-su", "m-begonvil"],
    /** public/opening içindeki kare sayısı (d000… bilgisayar, t000… telefon) */
    frames: { desktop: 3, phone: 2 },
    work: [
      { project: "tas-ev", picture: "t1", second: "m-ahsap" },
      { project: "yamac-evleri", picture: "s1", second: "s3" },
      { project: "koy-evi", picture: "salon", second: "v3" },
    ],
    kit: ["pano", "masa", "anahtar"],
    materials: ["m-tas", "m-su", "m-ahsap", "m-begonvil", "m-doku"],
  },
};

export type PageKey = keyof typeof site.pages;
