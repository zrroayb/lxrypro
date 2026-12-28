import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";

const ICON = {
  call: "M6.6 3.6 9 3l2 4.6-2 1.6a12 12 0 0 0 5.800 5.800l1.600-2 4.600 2-.6 2.400a2.600 2.600 0 0 1-2.700 2C10.500 19 5 13.500 4.600 6.300a2.600 2.600 0 0 1 2-2.700Z",
  chat: "M12 3.500a8.300 8.300 0 0 0-7.100 12.600L3.800 20.200l4.200-1.100A8.300 8.300 0 1 0 12 3.500Z",
  write: "M3.500 6h17v12h-17zM3.500 6.500l8.500 6.500 8.500-6.500",
};
/** Call, WhatsApp, write; house: slug of the page the visitor is asking from. As long as site.contact.live is false nothing is dialled. */
export function Ways({ locale, house, name, here }: { locale: Locale; house?: string; name?: string; here?: boolean }) {
  const d = t(locale), { phone, live } = site.contact, digits = phone.replace(/\D/g, "");
  const form = `${here ? "" : href(locale, { page: "contact" })}${house ? `?ev=${house}` : ""}#yazin`, sample = `${here ? "" : href(locale, { page: "contact" })}#telefon`;
  const to = { call: live ? `tel:+${digits}` : sample, chat: live ? `https://wa.me/${digits}?text=${encodeURIComponent(`${d.ask.hello}${name ? `: ${name}` : ""}`)}` : sample, write: form };
  return (["call", "chat", "write"] as const).map((k) => (
    <a key={k} href={to[k]} data-way={live || k === "write" ? undefined : k}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg><span>{d.ask[k]}</span></a>
  ));
}

/** The three ways stay at the lower edge of a phone (reach in lib/motion/engine.ts). */
export default function Reach(p: { locale: Locale; house?: string; name?: string }) {
  return <nav className="reach" data-reach aria-label={t(p.locale).contactCta}><Ways {...p} /></nav>;
}
