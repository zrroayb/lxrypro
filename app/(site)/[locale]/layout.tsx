import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import Motion from "@/components/Motion";
import Preloader from "@/components/Preloader";
import { isLocale, locales, t } from "@/lib/i18n";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: { default: "The Collection · BIEL Invest", template: "%s · BIEL Invest" },
  icons: { icon: "/favicon.svg" },
};

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <head>
        {/* Hide animated elements only when JS runs, so the page stays readable without it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Preloader label={t(locale).collection} />
        <Motion />
        {children}
      </body>
    </html>
  );
}
