import type { MetadataRoute } from "next";
import { collection } from "@/lib/content";
import { href, type Place } from "@/lib/paths";
import { locales, site, type PageKey } from "@/site.config";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const places: Place[] = [{}, ...(Object.keys(site.pages) as PageKey[]).map((page) => ({ page })), ...collection(site.defaultLocale).map((m) => ({ page: "projects" as const, slug: m.page }))];
  const url = (l: (typeof locales)[number], p: Place) => new URL(href(l, p), site.url).href;
  return places.flatMap((p) => locales.map((l) => ({ url: url(l, p), alternates: { languages: Object.fromEntries(locales.map((x) => [x, url(x, p)])) } })));
}
