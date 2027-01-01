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

  /** ziyaretçinin saatine göre hangi vaktin kaçta başladığı; başlıktaki düğmeyle elle de değişir, seçim hatırlanır */
  hours: { morning: 6, noon: 11, evening: 17, night: 20 },
  /** betik çalışmayan tarayıcının gördüğü vakit */
  firstHour: "night" as "morning" | "noon" | "evening" | "night",
  /** vakitlerin renkleri; "onPicture" görsellerin üstündeki yazı, hepsinde açık kalır */
  colors: {
    morning: { paper: "#e0e4e3", ink: "#1d2326", muted: "#56605f", line: "#b7c0bf", accent: "#b82a16", onAccent: "#ffffff", onPicture: "#f4f3ee" },
    noon: { paper: "#ebe4d8", ink: "#231b15", muted: "#665a4c", line: "#cabfae", accent: "#b82a16", onAccent: "#ffffff", onPicture: "#f7f1e7" },
    evening: { paper: "#1c1210", ink: "#f4e6d8", muted: "#bfa594", line: "#46322a", accent: "#e2502f", onAccent: "#ffffff", onPicture: "#f8ece0" },
    night: { paper: "#0b0e14", ink: "#e9ebef", muted: "#9ca4b3", line: "#29303d", accent: "#d63c26", onAccent: "#ffffff", onPicture: "#eef0f4" },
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
    privacy: { tr: "kisisel-veriler", en: "privacy" },
    cookies: { tr: "cerezler", en: "cookies" },
  },
  /** menü sırası; etiketler content/<dil>.json içinde "menu" altında */
  menu: ["about", "projects"] as ("projects" | "brand" | "about" | "contact")[],
  /** sayfanın en altındaki bağlantılar; "Bize yazın" düğmesi başlıkta ve telefonda altta hep durur */
  footMenu: ["about", "projects", "brand", "contact"] as ("projects" | "brand" | "about" | "contact")[],
  /** en alttaki yasal metinler */
  legalMenu: ["privacy", "cookies"] as ("privacy" | "cookies")[],

  /**
   * Kişisel veri (KVKK) metnindeki firma bilgileri; metnin kendisi content/<dil>.json içinde "legal" altında.
   * Boş bırakılan yer sayfada köşeli parantezle görünür. contact.live ya da indexable true iken boş varsa site kurulmaz (lib/legal.ts).
   */
  legal: {
    /** ticaret unvanı, kısaltmadan */
    company: "",
    /** tebligat adresi */
    address: "",
    /** ticaret sicil ya da MERSİS numarası */
    registry: "",
    /** kişisel veri başvurularının geleceği e-posta */
    email: "",
    /** formdan gelen bilgiyi firma adına tutan hizmet ve ülkesi, dile göre */
    formHost: { tr: "", en: "" },
    /** sözleşmeye dönmeyen talep kaç ay sonra silinir: firma karar verir, gerçekten silinmelidir */
    months: 12,
    /** metnin son değiştiği gün */
    updated: "2027-01-02",
  },

  /**
   * örnek iletişim bilgisi: gerçek değildir. live: false iken "Arayın" ve "WhatsApp" arama yapmaz, iletişim sayfasına götürür;
   * gerçek numara yazılınca true yapın, düğmeler telefonu ve WhatsApp'ı açar.
   */
  contact: { email: "ornek@example.com", phone: "+90 000 000 00 00", live: false },

  /**
   * proje sayfasının kapağından eve yürüyüş: public/koleksiyon/<name>.mp4, -ay gece, -dar telefon (scripts/marka/yuruyus.py çizer, yurpak.py filme çevirir).
   * words: düğmenin yazısı, content içinde "walkIn" altında. Olmayan projede kapak sabit durur.
   */
  walks: { "koy-evi": { name: "yuru" }, "tas-ev": { name: "yuru-tas", words: "shade" }, "yamac-evleri": { name: "yuru-yamac", words: "terrace" },
    "avlulu-ev": { name: "yuru-avlu", words: "court" },
    "revakli-ev": { name: "yuru-revak", words: "arcade" },
    "bag-evi": { name: "yuru-bag", words: "shade" },
    "teras-ev": { name: "yuru-teras", words: "stairs" } } as Record<string, { name: string; words?: "in" | "shade" | "terrace" | "court" | "arcade" | "stairs" } | undefined>,

  /** ana sayfa görselleri; metinleri content/<dil>.json içinde "home" altında, aynı sırayla */
  home: {
    /**
     * fotoğraf duvarı: public/home/duvar.webp (scripts/marka/duvar.py çizer). Ölçüler metre:
     * long duvarın boyu, tall ekranda görünen yükseklik; her fotoğrafın sol kenarı ve alt kenarının üstten uzaklığı
     */
    wall: { long: 13.4, tall: 2.9, notes: [[2.75, 2.06], [4.775, 1.74], [6.95, 1.885], [8.8, 2.06], [11, 2.01]] },
    /**
     * ilk ekran, maket sergisi: public/koleksiyon (scripts/marka/maket.py çizer, vitrin.py hazırlar), metinleri content/collection.json.
     * frames: bir maketin dönüş kareleri; rest: önden durduğu kare; step: yana bir adımda döndüğü kare sayısı.
     * sheet: gölgedeki hâlinin tek dosyadaki düzeni (sütun, kare sayısı)
     */
    show: { frames: 43, rest: 21, step: 10.5, sheet: [5, 22] },
    /**
     * revak: logonun kemerleri, public/koleksiyon/kemer[-aksam|-ay][-dik] (scripts/marka/revak.py çizer, revakpak.py hazırlar);
     * view: kemerlerin arkasındaki manzara, gündüz, akşam ve gece
     */
    gate: { frames: 41, view: { day: "/photos/teras.webp", evening: "/projects/yamac-evleri-3.webp", night: "/projects/yamac-evleri-3-gece.webp" } },
    /** "İşlerimiz" görselleri, metinlerle aynı sırada; house: açtığı ev, yoksa iletişim */
    works: [
      { src: "/projects/koy-evi.webp", house: "koy-evi" },
      { src: "/projects/yamac-evleri.webp", house: "yamac-evleri" },
      { src: "/projects/tas-ev.webp", house: "tas-ev" },
      { src: "/insaat/kaba.webp", house: "" },
    ],
    /** son bölümün görseli: <ad>.webp gündüz, <ad>-gece.webp gece */
    end: "/projects/tas-ev-3",
  },
};

export type PageKey = keyof typeof site.pages;
