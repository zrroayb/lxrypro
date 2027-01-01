import { t } from "@/lib/content";
import { fill, legalField } from "@/lib/legal";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Reach from "./Reach";

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2>{title}</h2><div>{children}</div></section>;
const List = ({ rows }: { rows: string[][] }) => <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
function Frame({ locale, title, lead, children }: { locale: Locale; title: string; lead: string; children: React.ReactNode }) {
  const d = t(locale).legal, day = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(site.legal.updated));
  return (
    <main id="icerik">
      <div className="intro homes-top"><h1>{title}</h1><p>{lead}</p></div>
      <div className="legal">{children}<p className="muted small">{d.updated}: {day}</p></div>
      <Reach locale={locale} />
    </main>
  );
}

/** What the law asks a company to tell before it takes a name and a number (KVKK, article 10). The words are in content/<locale>.json, the company in site.config.ts, both under "legal". */
export function PrivacyPage({ locale }: { locale: Locale }) {
  const d = t(locale).legal, p = d.privacy;
  return (
    <Frame locale={locale} title={p.title} lead={p.lead}>
      {!site.contact.live && <p className="legal-sample">{d.sample}</p>}
      <Part title={p.who}><List rows={(["company", "address", "registry", "email"] as const).map((k) => [d.fields[k], legalField(locale, k)])} /></Part>
      {p.parts.map((x) => <Part key={x.title} title={x.title}>{x.text.map((s) => <p key={s}>{fill(locale, s)}</p>)}</Part>)}
    </Frame>
  );
}

/** The site sets no cookies; scripts/check.cjs fails as soon as that is no longer true. */
export function CookiesPage({ locale }: { locale: Locale }) {
  const c = t(locale).legal.cookies;
  return (
    <Frame locale={locale} title={c.title} lead={c.lead}>
      {c.parts.map((x, i) => <Part key={x.title} title={x.title}>{i ? x.text.map((s) => <p key={s}>{s}</p>) : <List rows={c.record} />}</Part>)}
      <p><a href={href(locale, { page: "privacy" })}>{c.more}</a></p>
    </Frame>
  );
}
