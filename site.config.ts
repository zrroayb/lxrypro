/**
 * Yeni firma için değişecek tek ayar dosyası.
 * Metinler ve projeler: content/ klasörü. 3D sahneler: lib/three/scenes/.
 */
export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];

export const site = {
  name: "Revakta Yapı",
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
    about: { tr: "hakkimizda", en: "about" },
    contact: { tr: "iletisim", en: "contact" },
  },
  /** menü sırası; etiketler content/<dil>.json içinde "menu" altında */
  menu: ["projects", "about", "contact"] as ("projects" | "about" | "contact")[],

  /** örnek iletişim bilgisi: gerçek değildir */
  contact: { email: "ornek@example.com", phone: "+90 000 000 00 00" },

  /** ana sayfadaki 3D hikâye: sıra ve uzunluk (ekran yüksekliği cinsinden) */
  story: [
    { scene: "opening", length: 1.6 },
    { scene: "rise", length: 7 },
    { scene: "facade", length: 5.5 },
    { scene: "section", length: 6 },
    { scene: "enter", length: 6.5 },
    { scene: "evening", length: 3 },
  ] as { scene: string; length: number }[],

  /** 3D sahnenin malzeme ve ışık renkleri */
  scene: {
    /** cephe: concrete | brick | travertine | plaster */
    skin: "concrete",
    panel: "#c6c7c3",
    wood: "#bda88c",
    metal: "#4b5154",
    concrete: "#bdbeba",
    formwork: "#c9a57a",
    steel: "#8f9596",
    rebar: "#80503c",
    earth: "#b6aea1",
    field: "#9a9f86",
    asphalt: "#7d8283",
    paving: "#c3c4bf",
    city: "#cdd1d0",
    leaf: "#5d6d4c",
    bark: "#5b5249",
    grass: "#7e8762",
    lawn: "#7f8a63",
    drawing: "#d8341f",
    /** taş duvar, begonvil, deniz ve havuz */
    masonry: "#b7a58a",
    bloom: "#c22a72",
    sea: "#0b5573",
    pool: "#3795a3",
  },
};

export type PageKey = keyof typeof site.pages;
export type SceneColors = typeof site.scene;
