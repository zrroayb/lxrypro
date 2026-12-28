import type { Metadata } from "next";
import "./globals.css";
import Mark, { Logo } from "@/components/Mark";
import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { modeOf } from "@/lib/hours";
import { HEAD, fontFaces, themeVars } from "@/lib/theme";
import { locales, site } from "@/site.config";

export const metadata: Metadata = { title: `404 · ${site.name}`, robots: { index: false } };

/** out/404.html: the server does not know the visitor's language here, so both are shown. */
export default function NotFound() {
  return (
    <html lang={site.defaultLocale} data-hour={site.firstHour} data-mode={modeOf(site.firstHour)} suppressHydrationWarning>
      <head><style dangerouslySetInnerHTML={{ __html: fontFaces + themeVars }} /><script dangerouslySetInnerHTML={{ __html: HEAD }} /></head>
      <body>
        <header className="head"><a className="head-name" href={href(site.defaultLocale)} aria-label={site.name}><Logo /></a></header>
        <main className="lost">
          <Mark />
          {locales.map((l, i) => {
            const d = t(l).notFound, H = i ? "h2" : "h1";
            return <section key={l} lang={l}><H>{d.title}</H><p>{d.text}</p><a className="button" href={href(l)}>{d.home}</a></section>;
          })}
        </main>
      </body>
    </html>
  );
}
