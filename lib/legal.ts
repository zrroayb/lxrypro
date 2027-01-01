import { t } from "./content";
import { site, type Locale } from "@/site.config";

type Field = "company" | "address" | "registry" | "email" | "formHost";
const raw = (k: Field, locale: Locale) => (k === "formHost" ? site.legal.formHost[locale] : site.legal[k]);

/** One detail of the company; while it is empty the sample shows its name in square brackets. A real site is not built with a gap in its legal text. */
export function legalField(locale: Locale, k: Field): string {
  const v = raw(k, locale);
  if (!v && (site.contact.live || site.indexable)) throw new Error(`site.config.ts: legal.${k} (${locale}) boş. Gerçek sitede kişisel veri metni eksik yayınlanamaz.`);
  return v || `[${t(locale).legal.fields[k]}]`;
}
/** "{email}" and the like in the texts of content/<locale>.json */
export const fill = (locale: Locale, text: string) => text.replace(/\{(formHost|email|months)\}/g, (_, k: Field | "months") => (k === "months" ? String(site.legal.months) : legalField(locale, k)));
