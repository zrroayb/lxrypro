import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import { isLocale, t } from "@/lib/content";
import { fontFaces, themeVars } from "@/lib/theme";
import { locales, site } from "@/site.config";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = t(locale);
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} · ${d.tagline}`, template: `%s · ${site.name}` },
    description: d.description,
    robots: { index: site.indexable, follow: site.indexable },
    icons: { icon: "/favicon.svg" },
  };
}

// "live" = the 3D story may run; without it the page shows still pictures. Decided before first paint.
const HEAD = `(function(d,n){d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.WebGL2RenderingContext&&!(n.connection&&n.connection.saveData)&&!(n.deviceMemory&&n.deviceMemory<3)&&!(n.hardwareConcurrency&&n.hardwareConcurrency<3)||window.__forceGL)d.classList.add('live')})(document.documentElement,navigator)`;

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {site.fonts.files.filter((f) => f.preload).map((f) => <link key={f.src} rel="preload" as="font" type="font/woff2" href={f.src} crossOrigin="" />)}
        <style dangerouslySetInnerHTML={{ __html: fontFaces + themeVars }} />
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
      </head>
      <body>
        <a className="skip" href="#icerik">{t(locale).skip}</a>
        <Motion />
        {children}
        <Footer locale={locale} />
      </body>
    </html>
  );
}
