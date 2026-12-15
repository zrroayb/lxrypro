import type { Metadata } from "next";
import Hero from "@/components/Hero";
import Collection from "@/components/Collection";
import Marquee from "@/components/Marquee";
import Advisor from "@/components/Advisor";
import { heroLayers } from "@/lib/content";
import { locales, t, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = t(locale);
  return {
    title: { absolute: `${d.collection} · BIEL Invest` },
    description: d.openingLine,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/`])) },
    openGraph: { title: `${d.collection} · BIEL Invest`, description: d.openingLine, images: [heroLayers.flat] },
  };
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return (
    <main>
      <Hero locale={locale} />

      <Collection locale={locale} />
      <Marquee locale={locale} />
      <Advisor locale={locale} />
    </main>
  );
}
