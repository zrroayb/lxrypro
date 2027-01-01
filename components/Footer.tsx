import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { Logo } from "./Mark";
import { site, type Locale } from "@/site.config";

export default function Footer({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <footer className="foot">
      <a className="foot-name" href={href(locale)} aria-label={site.name}><Logo /></a>
      <nav>{site.footMenu.map((page) => <a key={page} href={href(locale, { page })}>{d.menu[page]}</a>)}</nav>
      <nav className="foot-legal muted" aria-label={d.legal.label}>{site.legalMenu.map((page) => <a key={page} href={href(locale, { page })}>{d.menu[page]}</a>)}</nav>
      <p>{d.demo}</p>
    </footer>
  );
}
