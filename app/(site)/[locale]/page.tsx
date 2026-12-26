import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Story from "@/components/Story";
import { isLocale } from "@/lib/content";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <Header locale={locale} over />
      <main id="icerik"><Story locale={locale} /></main>
    </>
  );
}
