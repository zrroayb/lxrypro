import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Facts from "@/components/Facts";
import Main from "@/components/Home";
import { isLocale } from "@/lib/content";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      {(["ilk-small", "ilk"] as const).map((f) => <link key={f} rel="preload" as="image" href={`/acilis/${f}.webp`} media={f === "ilk" ? "(min-aspect-ratio: 9001/10000)" : "(max-aspect-ratio: 9/10)"} fetchPriority="high" />)}
      <Header locale={locale} over />
      <Facts locale={locale} />
      <Main locale={locale} />
    </>
  );
}
