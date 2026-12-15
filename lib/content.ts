import properties from "@/content/properties.json";
import collection from "@/content/collection.json";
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
