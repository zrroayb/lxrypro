import { t } from "@/lib/content";
import { href, type Place } from "@/lib/paths";
import Hours from "./Hours";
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
  const write = <a className="write" href={href(locale, { page: "contact" })} aria-current={place.page === "contact" ? "page" : undefined}>{d.contactCta}</a>;
  return (
    <header className={over ? "head head-over" : "head"} data-head>
      <a className="head-name" href={href(locale)} aria-label={site.name}><Logo /></a>
      <nav className="head-wide" aria-label={d.menuOpen}>{links}{write}</nav>
      <Hours words={d.hours} />
      <details className="head-small" data-menu>
        <summary><span>{d.menuOpen}</span><span>{d.menuClose}</span></summary>
        <nav aria-label={d.menuOpen}>{links}{write}</nav>
      </details>
    </header>
  );
}
