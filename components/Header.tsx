import { t } from "@/lib/content";
import { href, type Place } from "@/lib/paths";
import { Logo } from "./Mark";
import { locales, site, type Locale } from "@/site.config";

export default function Header({ locale, place = {}, over }: { locale: Locale; place?: Place; /** lies on the pictures of the home page */ over?: boolean }) {
  const d = t(locale), other = locales.find((l) => l !== locale);
  const links = (
    <>
      {site.menu.map((page) => (
        <a key={page} href={href(locale, { page })} aria-current={place.page === page ? "page" : undefined}>{d.menu[page]}</a>
      ))}
      {other && <a href={href(other, place)} hrefLang={other} lang={other}>{d.switchTo}</a>}
    </>
  );
  return (
    <header className={over ? "head head-over" : "head"} data-head>
      <a className="head-name" href={href(locale)} aria-label={site.name}><Logo /></a>
      <nav className="head-wide" aria-label={d.menuOpen}>{links}</nav>
      <button type="button" className="sun" data-mode-switch aria-label={d.mode.label}><i aria-hidden="true" /><span className="by-day">{d.mode.day}</span><span className="by-night">{d.mode.night}</span></button>
      <details className="head-small" data-menu>
        <summary><span>{d.menuOpen}</span><span>{d.menuClose}</span></summary>
        <nav aria-label={d.menuOpen}>{links}</nav>
      </details>
    </header>
  );
}
