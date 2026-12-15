export const locales = ["en", "ru", "tr"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

const dict = {
  en: {
    mapKicker: "Biel Invest · Bodrum",
    mapTitle: "Bodrum, from above",
    mapLine: "Choose an area to see its residences",
    area: "Area",
    allHere: "All residences in this area",
    close: "Close",
    terrainCredit:
      "Terrain: AWS Terrain Tiles. Produced using Copernicus data and information funded by the European Union (EU-DEM layers); SRTM data courtesy of the U.S. Geological Survey; ETOPO1, U.S. National Oceanic and Atmospheric Administration.",
    portfolio: "Portfolio",
    portfolioLine: "Every residence in the collection, with its area, figures and price",
    filterType: "Type",
    all: "All",
    sort: "Sort",
    sortDefault: "Featured",
    sortHigh: "Price, high to low",
    sortLow: "Price, low to high",
    noResults: "No residences match these filters.",
    collection: "The Collection",
    heroWord: "Collection",
    pictured: "Pictured",
    manifesto: "The finest of the Biel Invest portfolio: residences on the Aegean around Bodrum, each chosen for its setting and its architecture.",
    openingLine: "Residences on the Aegean, around Bodrum",
    scroll: "Scroll",
    contents: "Contents",
    residences: "Residences",
    filmNote: "Moving image made from the listing photo with AI",
    discover: "Discover the residence",
    price: "Price",
    atAGlance: "At a Glance",
    overview: "Overview",
    highlights: "Highlights",
    specs: "Specifications",
    gallery: "Gallery",
    visualization: "Visualization",
    next: "Next residence",
    viewing: "Arrange a viewing",
    advisor: "Your advisor",
    call: "Call",
    whatsapp: "Chat on WhatsApp",
    office: "Office",
    reference: "Reference",
    contact: "Contact",
    tagline: "Distinguished properties in Bodrum, Istanbul & Cyprus",
    fullPortfolio: "Full portfolio on bielinvest.com",
    rights: "All rights reserved.",
  },
  ru: {
    mapKicker: "Biel Invest · Бодрум",
    mapTitle: "Бодрум с высоты",
    mapLine: "Выберите район, чтобы увидеть его резиденции",
    area: "Район",
    allHere: "Все резиденции района",
    close: "Закрыть",
    terrainCredit:
      "Рельеф: AWS Terrain Tiles. Создано с использованием данных и информации Copernicus, финансируемых Европейским союзом (слои EU-DEM); данные SRTM предоставлены Геологической службой США; ETOPO1, Национальное управление океанических и атмосферных исследований США.",
    portfolio: "Портфолио",
    portfolioLine: "Все резиденции коллекции: район, параметры и цена",
    filterType: "Тип",
    all: "Все",
    sort: "Сортировка",
    sortDefault: "Подборка",
    sortHigh: "Цена по убыванию",
    sortLow: "Цена по возрастанию",
    noResults: "Нет резиденций с такими условиями.",
    collection: "Коллекция",
    heroWord: "Коллекция",
    pictured: "На фото",
    manifesto: "Лучшее из портфеля Biel Invest: резиденции на Эгейском побережье вокруг Бодрума, каждая выбрана за расположение и архитектуру.",
    openingLine: "Резиденции на Эгейском побережье, вокруг Бодрума",
    scroll: "Листайте",
    contents: "Содержание",
    residences: "Резиденции",
    filmNote: "Движение создано ИИ на основе фото объекта",
    discover: "Подробнее о резиденции",
    price: "Цена",
    atAGlance: "Коротко",
    overview: "Обзор",
    highlights: "Главное",
    specs: "Характеристики",
    gallery: "Галерея",
    visualization: "Визуализация",
    next: "Следующая резиденция",
    viewing: "Записаться на просмотр",
    advisor: "Ваш консультант",
    call: "Позвонить",
    whatsapp: "Написать в WhatsApp",
    office: "Офис",
    reference: "Референс",
    contact: "Контакты",
    tagline: "Избранная недвижимость в Бодруме, Стамбуле и на Кипре",
    fullPortfolio: "Полное портфолио на bielinvest.com",
    rights: "Все права защищены.",
  },
  tr: {
    mapKicker: "Biel Invest · Bodrum",
    mapTitle: "Bodrum, yukarıdan",
    mapLine: "Konutlarını görmek için bir bölge seçin",
    area: "Bölge",
    allHere: "Bu bölgedeki tüm konutlar",
    close: "Kapat",
    terrainCredit:
      "Arazi verisi: AWS Terrain Tiles. Avrupa Birliği tarafından finanse edilen Copernicus verileri ve bilgileri kullanılarak üretilmiştir (EU-DEM katmanları); SRTM verisi ABD Jeoloji Araştırmaları Kurumu (USGS) izniyle; ETOPO1, ABD Ulusal Okyanus ve Atmosfer İdaresi (NOAA).",
    portfolio: "Portföy",
    portfolioLine: "Koleksiyondaki tüm konutlar; bölgesi, rakamları ve fiyatıyla",
    filterType: "Tip",
    all: "Tümü",
    sort: "Sırala",
    sortDefault: "Öne çıkanlar",
    sortHigh: "Fiyat, yüksekten düşüğe",
    sortLow: "Fiyat, düşükten yükseğe",
    noResults: "Bu seçimlere uyan konut yok.",
    collection: "Koleksiyon",
    heroWord: "Koleksiyon",
    pictured: "Fotoğrafta",
    manifesto: "Biel Invest portföyünün en seçkinleri: Bodrum çevresinde, Ege kıyısında, konumu ve mimarisiyle seçilmiş konutlar.",
    openingLine: "Bodrum çevresinde, Ege kıyısında konutlar",
    scroll: "Kaydırın",
    contents: "İçindekiler",
    residences: "Konutlar",
    filmNote: "Hareketli görüntü, ilan fotoğrafından yapay zekâ ile oluşturuldu",
    discover: "Konutu keşfedin",
    price: "Fiyat",
    atAGlance: "Bir Bakışta",
    overview: "Genel Bakış",
    highlights: "Öne Çıkanlar",
    specs: "Özellikler",
    gallery: "Galeri",
    visualization: "Görselleştirme",
    next: "Sonraki konut",
    viewing: "Gösterim için randevu alın",
    advisor: "Danışmanınız",
    call: "Ara",
    whatsapp: "WhatsApp'tan yaz",
    office: "Ofis",
    reference: "Referans",
    contact: "İletişim",
    tagline: "Bodrum, İstanbul ve Kıbrıs'ın seçkin mülkleri",
    fullPortfolio: "Tüm portföy bielinvest.com'da",
    rights: "Tüm hakları saklıdır.",
  },
} satisfies Record<Locale, Record<string, string>>;

export type Dict = (typeof dict)["en"];
export const t = (locale: Locale): Dict => dict[locale];

/** "6 residences", with the plural each language needs */
export function residenceCount(locale: Locale, n: number) {
  if (locale === "en") return `${n} ${n === 1 ? "residence" : "residences"}`;
  if (locale === "tr") return `${n} konut`;
  const m10 = n % 10, m100 = n % 100;
  const word = m10 === 1 && m100 !== 11 ? "резиденция" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "резиденции" : "резиденций";
  return `${n} ${word}`;
}

/** "6 residences in 4 areas" */
export function mapCount(locale: Locale, residences: number, areas: number) {
  if (locale === "en") return `${residenceCount(locale, residences)} in ${areas} ${areas === 1 ? "area" : "areas"}`;
  if (locale === "tr") return `${areas} bölgede ${residences} konut`;
  return `${residenceCount(locale, residences)} в ${areas} ${areas % 10 === 1 && areas % 100 !== 11 ? "районе" : "районах"}`;
}
