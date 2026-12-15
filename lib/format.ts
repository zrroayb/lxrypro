import type { Locale } from "./i18n";

const intl: Record<Locale, string> = { en: "en-US", ru: "ru-RU", tr: "tr-TR" };
export const intlLocale = (l: Locale) => intl[l];

/** "2500 m²" -> { n: 2500, unit: "m²" } ; "4" -> { n: 4, unit: "" } */
export function splitNumber(value: string) {
  const m = value.trim().match(/^([\d.,\s]+)\s*(.*)$/);
  if (!m) return null;
  const n = Number(m[1].replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? { n, unit: m[2] } : null;
}

export const formatNumber = (n: number, l: Locale) => new Intl.NumberFormat(intl[l]).format(n);

/** Locale-aware fact value: "10700 m²" -> "10,700 m²" (en) / "10 700 m²" (ru) / "10.700 m²" (tr) */
export function formatFact(value: string, l: Locale) {
  const s = splitNumber(value);
  return s ? `${formatNumber(s.n, l)}${s.unit ? ` ${s.unit}` : ""}` : value;
}
