import type { Metadata } from "next";
import { t } from "./content";
import { href, type Place } from "./paths";
import { locales, site, type Locale } from "@/site.config";

/** Title, description, canonical, language versions and share picture of one page. */
export function pageMeta(locale: Locale, place: Place = {}, o: { title?: string; description?: string; image?: string } = {}): Metadata {
  const d = t(locale), title = o.title ? `${o.title} · ${site.name}` : `${site.name} · ${d.home.rise.title}`, description = o.description ?? d.description;
  const languages = { ...Object.fromEntries(locales.map((l) => [l, href(l, place)])), "x-default": href(site.defaultLocale, place) };
  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: { canonical: href(locale, place), languages },
    openGraph: { title, description, url: href(locale, place), siteName: site.name, locale, type: "website", images: [{ url: o.image ?? `/share-${locale}.jpg` }] },
    twitter: { card: "summary_large_image" },
    robots: { index: site.indexable, follow: site.indexable },
    icons: { icon: "/favicon.svg" },
  };
}
