import tr from "@/content/tr.json";
import en from "@/content/en.json";
import list from "@/content/projects.json";
import models from "@/content/collection.json";
import { locales, site, type Locale } from "@/site.config";

export type Dict = typeof tr;

const dict: Record<Locale, Dict> = { tr, en };
export const t = (locale: Locale) => dict[locale];
export type Project = { slug: string; name: string; kind: string; text: string; body: string[]; captions: string[]; facts: { storeys: number; height: number; area: number } };
export const projects = (locale: Locale): Project[] => list.map((p) => ({ slug: p.slug, facts: p.facts, ...p[locale] }));
/** the house models of the showroom (components/Showroom.tsx), pictures in public/koleksiyon */
export type Status = "sale" | "building" | "done";
export type Model = { slug: string; /** address of its own page */ page: string; /** has photographs and a long text in projects.json */ project?: string; status: Status; storeys: number; area: number; name: string; kind: string; text: string };
export const collection = (locale: Locale): Model[] => models.map(({ tr: a, en: b, status, ...m }) => ({ ...m, status: status as Status, ...(locale === "tr" ? a : b) }));
/** "2 kat", "1 storey" */
export const storeysOf = (locale: Locale, n: number) => `${n} ${n === 1 && locale === "en" ? "storey" : dict[locale].home.projects.storeys}`;
/** rendered by scripts/render, see README */
export const pictureOf = (slug: string) => `/projects/${slug}.webp`;
/** the same picture at night */
export const nightOf = (src: string) => src.replace(/\.webp$/, "-gece.webp");
/** the same picture for phones */
export const smallOf = (src: string) => src.replace(/\.webp$/, "-small.webp");
export const viewOf = (slug: string, i: number) => `/projects/${slug}${i ? `-${i + 1}` : ""}.webp`;
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
/** the cover of a project with a walk fills the whole screen on phones too (.grow in globals.css) */
export const growOf = (slug: string) => (site.walks[slug] ? "grow-full" : "");
