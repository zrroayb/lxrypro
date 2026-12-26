import type { Metadata } from "next";
import "./globals.css";
import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { fontFaces, themeVars } from "@/lib/theme";
import { locales, site } from "@/site.config";

export const metadata: Metadata = { title: `404 · ${site.name}`, robots: { index: false } };

/** out/404.html: the server does not know the visitor's language here, so both are shown. */
export default function NotFound() {
  return (
    <html lang={site.defaultLocale}>
      <head><style dangerouslySetInnerHTML={{ __html: fontFaces + themeVars }} /></head>
      <body>
        <header className="head"><a className="head-name" href={href(site.defaultLocale)}>{site.name}</a></header>
        <main className="lost">
          <svg viewBox="0 0 220 160" aria-hidden="true"><path d="M20 150H200M40 150V110H180V150M40 110V70H180V110M75 150V70M110 150V70M145 150V70" /><path className="gap" d="M40 58V22H180V58Z" /></svg>
          {locales.map((l, i) => {
            const d = t(l).notFound, H = i ? "h2" : "h1";
            return <section key={l} lang={l}><H>{d.title}</H><p>{d.text}</p><a className="button" href={href(l)}>{d.home}</a></section>;
          })}
        </main>
      </body>
    </html>
  );
}
