import tr from "@/content/tr.json";
import en from "@/content/en.json";
import { locales, type Locale } from "@/site.config";

export type Beat = { title: string; text: string };
export type StoryText = { alt: string; beats: Beat[] };
export type Dict = Omit<typeof tr, "story" | "menu"> & { menu: Record<string, string>; story: Record<string, StoryText> };

const dict: Record<Locale, Dict> = { tr, en };
export const t = (locale: Locale) => dict[locale];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
