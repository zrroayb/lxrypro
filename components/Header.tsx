import { t } from "@/lib/content";
import { locales, site, type Locale } from "@/site.config";

export default function Header({ locale, path = "" }: { locale: Locale; path?: string }) {
  const d = t(locale), other = locales.find((l) => l !== locale);
  return (
    <header className="head">
      <a className="head-name" href={`/${locale}/`}>{site.name}</a>
      <nav>
        {site.menu.map((m) => (
          <a key={m.key} href={`/${locale}/${m.path}`} aria-current={path === m.path ? "page" : undefined}>{d.menu[m.key]}</a>
        ))}
        {other && <a href={`/${other}/${path}`} hrefLang={other} lang={other}>{d.switchTo}</a>}
      </nav>
    </header>
  );
}
