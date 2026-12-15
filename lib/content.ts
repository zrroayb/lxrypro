import properties from "@/content/properties.json";
import collection from "@/content/collection.json";
import regionTable from "@/content/regions.json";
import terrainJson from "@/public/terrain/terrain.json";
import type { Locale } from "./i18n";

type Fact = { label: string; value: string };
type Localized = {
  title: string;
  area: string;
  type: string;
  status: string;
  price: string;
  facts: Fact[];
  overview: string[];
  highlights: string[];
  specs: string[];
  reference: string | null;
};
type RawProperty = {
  slug: string;
  source: string;
  i18n: Record<Locale, Localized>;
  images: { src: string; w: number; h: number }[];
};

/** One of the three figures the collection scene shows for every residence (value null when not listed). */
export type SlotFact = { label: string; value: string | null };

export type Residence = Localized & {
  slug: string;
  number: string;
  name: string;
  tagline: string | null;
  cover: string;
  visualization: boolean;
  /** 16:9 scene clip made from one listing photo, and its first frame */
  film: { src: string; poster: string; from: string } | null;
  slots: SlotFact[];
  images: { src: string; w: number; h: number }[];
  /** euros, for sorting; null when the price is on request */
  priceValue: number | null;
  /** key of the map area (content/regions.json), null when the area is not on the map */
  areaKey: string | null;
  /** English type, for filtering across languages */
  typeKey: string;
};

type Entry = { slug: string; cover: string; visualization?: boolean; film?: string };

const raw = properties as RawProperty[];

/** The scene compares the same three figures across residences, matched by their English label. */
const SLOTS = ["Bedrooms", "Gross m²", "Plot m²"] as const;

function slotLabel(key: string, locale: Locale) {
  for (const p of raw) {
    const i = p.i18n.en.facts.findIndex((f) => f.label === key);
    if (i !== -1) return p.i18n[locale].facts[i].label;
  }
  return key;
}

function slotFacts(p: RawProperty, locale: Locale): SlotFact[] {
  return SLOTS.map((key) => {
    const i = p.i18n.en.facts.findIndex((f) => f.label === key);
    return i === -1
      ? { label: slotLabel(key, locale), value: null }
      : { label: p.i18n[locale].facts[i].label, value: p.i18n[locale].facts[i].value };
  });
}

function splitTitle(title: string) {
  const i = title.indexOf(" — ");
  if (i === -1) return { name: title, tagline: null };
  return { name: title.slice(0, i), tagline: title.slice(i + 3) };
}

function priceValue(price: string) {
  const digits = price.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : null;
}

/* Map ---------------------------------------------------------------- */

type Region = { key: string; lat: number; lon: number; match: string[] };
const regions = regionTable.regions as Region[];
const norm = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").trim();

function regionOf(p: RawProperty): Region | null {
  const names = Object.values(p.i18n).map((l) => norm(l.area));
  return regions.find((r) => r.match.some((m) => names.includes(norm(m)))) ?? null;
}

export const terrain = terrainJson as unknown as {
  zoom: number;
  origin: [number, number];
  pixels: [number, number];
  km: [number, number];
  files: Record<"desktop" | "mobile", { src: string; size: [number, number] }>;
  seaKm: number;
};

/** Position on the terrain, 0..1 from the north-west corner (Web Mercator, as the tiles) */
export function toMap(lat: number, lon: number) {
  const n = 2 ** terrain.zoom * 256;
  const x = ((lon + 180) / 360) * n;
  const y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
  return { u: (x - terrain.origin[0]) / terrain.pixels[0], v: (y - terrain.origin[1]) / terrain.pixels[1] };
}

/** The point the map camera frames: the north shore of the peninsula, facing the gulf. Not tied to any listing. */
export const mapAnchor = toMap(37.16, 27.4);

export type MapArea = { key: string; name: string; u: number; v: number; residences: Residence[] };

/** Areas that have residences, west to east. Residences whose area is not in regions.json stay off the map. */
export function getMapAreas(locale: Locale): MapArea[] {
  const areas = new Map<string, MapArea>();
  for (const r of getResidences(locale)) {
    if (!r.areaKey) continue;
    const reg = regions.find((g) => g.key === r.areaKey)!;
    const pos = toMap(reg.lat, reg.lon);
    if (pos.u < 0 || pos.u > 1 || pos.v < 0 || pos.v > 1) continue;
    if (!areas.has(reg.key)) areas.set(reg.key, { key: reg.key, name: r.area, ...pos, residences: [] });
    areas.get(reg.key)!.residences.push(r);
  }
  return [...areas.values()].sort((a, b) => a.u - b.u);
}

export function getResidences(locale: Locale): Residence[] {
  return (collection.residences as Entry[]).map((entry, i) => {
    const p = raw.find((r) => r.slug === entry.slug);
    if (!p) throw new Error(`Unknown residence ${entry.slug}`);
    const l = p.i18n[locale];
    const { name, tagline } = splitTitle(l.title);
    return {
      ...l,
      slug: p.slug,
      number: String(i + 1).padStart(2, "0"),
      name,
      tagline,
      cover: `/properties/${p.slug}/${entry.cover}`,
      visualization: Boolean(entry.visualization),
      film: entry.film ? { src: `/film/${p.slug}.mp4`, poster: `/film/${p.slug}.jpg`, from: entry.film } : null,
      slots: slotFacts(p, locale),
      images: p.images,
      priceValue: priceValue(p.i18n.en.price),
      areaKey: regionOf(p)?.key ?? null,
      typeKey: p.i18n.en.type,
    };
  });
}

export function getResidence(locale: Locale, slug: string) {
  const all = getResidences(locale);
  const i = all.findIndex((r) => r.slug === slug);
  if (i === -1) return null;
  return { residence: all[i], next: all[(i + 1) % all.length] };
}

export const slugs = collection.residences.map((r) => r.slug);
export const opening = `/properties/${collection.opening.slug}/${collection.opening.image}`;
/** Layered hero files made by scripts/hero-layers.py from the opening photo. */
export const heroLayers = {
  desktop: { back: `${collection.opening.layers}/desktop-back.webp`, front: `${collection.opening.layers}/desktop-front.webp` },
  mobile: { back: `${collection.opening.layers}/mobile-back.webp`, front: `${collection.opening.layers}/mobile-front.webp` },
  flat: `${collection.opening.layers}/desktop.jpg`,
};
/** The residence the opening photo shows, for its caption. */
export const openingResidence = (locale: Locale) => getResidences(locale).find((r) => r.slug === collection.opening.slug)!;
export const advisor = collection.advisor;
