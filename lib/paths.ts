import { site, type Locale, type PageKey } from "@/site.config";

export type Place = { page?: PageKey; slug?: string };
export const href = (locale: Locale, { page, slug }: Place = {}) => `/${locale}/${page ? `${site.pages[page][locale]}/` : ""}${slug ? `${slug}/` : ""}`;
export const pageOf = (locale: Locale, section: string) => (Object.keys(site.pages) as PageKey[]).find((k) => site.pages[k][locale] === section);
