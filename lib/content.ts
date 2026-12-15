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

export type Residence = Localized & {
  slug: string;
  number: string;
  name: string;
  tagline: string | null;
  cover: string;
  visualization: boolean;
  images: { src: string; w: number; h: number }[];
};

const raw = properties as RawProperty[];

function splitTitle(title: string) {
  const i = title.indexOf(" — ");
  if (i === -1) return { name: title, tagline: null };
  return { name: title.slice(0, i), tagline: title.slice(i + 3) };
}

export function getResidences(locale: Locale): Residence[] {
  return collection.residences.map((entry, i) => {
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
      visualization: Boolean((entry as { visualization?: boolean }).visualization),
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
