import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import { isLocale, t } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { modeOf } from "@/lib/hours";
import { HEAD, fontFaces, themeVars } from "@/lib/theme";
import { locales, site } from "@/site.config";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMeta(locale);
}

// "live" = the showroom may move; without it the models are a plain row of pictures. Decided before first paint.

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} data-hour={site.firstHour} data-mode={modeOf(site.firstHour)} suppressHydrationWarning>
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
