import type { Metadata } from "next";
import { collection, pictureOf, projects, storeysOf, t, type Model } from "./content";
import { href, type Place } from "./paths";
import { locales, site, type Locale } from "@/site.config";

/** Title, description, canonical, language versions and share picture of one page. */
export function pageMeta(locale: Locale, place: Place = {}, o: { title?: string; description?: string; image?: string } = {}): Metadata {
  const [name, text] = t(locale).search[place.page ?? "home"], title = `${o.title ?? name} · ${site.name}`, description = o.description ?? text;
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
    // Safari on a phone turns numbers into links before the page has started, and the page then no longer fits its script
    formatDetection: { telephone: false, date: false, address: false, email: false },
  };
}

/** What people search for: "Koy Evi: Bodrum'da satılık havuzlu villa". The patterns are in content/<locale>.json under "search". */
export function houseMeta(locale: Locale, m: Model) {
  const d = t(locale), p = projects(locale).find((x) => x.slug === m.project), kind = (m.status === "done" && p?.kind) || m.kind, size = `${new Intl.NumberFormat(locale).format(m.area)} m², ${storeysOf(locale, m.storeys)}.`;
  return { title: d.search.house[m.status].replace("{name}", m.name).replace("{kind}", kind[0].toLocaleLowerCase(locale) + kind.slice(1)), description: `${p?.text ?? m.text} ${size}`, image: `/share-${m.page}-${locale}.jpg` };
}

const full = (path: string) => new URL(path, site.url).href;
const firm = () => ({ "@type": "Organization", "@id": full("/#firma"), name: site.name, url: full("/"), logo: full("/favicon.svg"), areaServed: "Bodrum, Türkiye",
  // the sample phone and address are never told to a search engine
  ...(site.contact.live ? { telephone: site.contact.phone, email: site.contact.email } : {}) });

/** The same facts for search engines (schema.org). Only what the page itself says. */
export function facts(locale: Locale, place: Place = {}): object {
  const d = t(locale), list: object[] = [firm()], crumbs: [string, Place][] = [[site.name, {}]];
  if (!place.page) list.push({ "@type": "WebSite", name: site.name, url: full(href(locale)), inLanguage: locale, publisher: { "@id": full("/#firma") } });
  else crumbs.push([d.menu[place.page], { page: place.page }]);
  if (place.page === "about") list.push({ "@type": "FAQPage", mainEntity: d.aboutPage.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  if (place.page === "projects" && !place.slug) list.push({ "@type": "ItemList", itemListElement: collection(locale).map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: full(href(locale, { page: "projects", slug: m.page })) })) });
  const m = place.slug && collection(locale).find((x) => x.page === place.slug);
  if (m) {
    crumbs.push([m.name, place]);
    list.push({ "@type": "House", name: m.name, description: m.text, url: full(href(locale, place)), image: full(m.project ? pictureOf(m.page) : `/koleksiyon/${m.slug}.webp`), floorSize: { "@type": "QuantitativeValue", value: m.area, unitCode: "MTK" } });
  }
  if (crumbs.length > 1) list.push({ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: full(href(locale, p)) })) });
  return { "@context": "https://schema.org", "@graph": list };
}
