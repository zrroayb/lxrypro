import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import { ModelPage, ProjectPage } from "@/components/Pages";
import { collection, isLocale, pictureOf } from "@/lib/content";
import { pageOf } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { locales, site } from "@/site.config";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => collection(locale).map((m) => ({ locale, section: site.pages.projects[locale], slug: m.page })));
type Props = { params: Promise<{ locale: string; section: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params, p = isLocale(locale) && collection(locale).find((x) => x.page === slug);
  return p ? pageMeta(locale as "tr", { page: "projects", slug }, { title: p.name, description: p.text, ...(p.project && { image: pictureOf(slug) }) }) : {};
}

export default async function Detail({ params }: Props) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || pageOf(locale, section) !== "projects" || !collection(locale).some((m) => m.page === slug)) notFound();
  const photos = collection(locale).find((m) => m.page === slug)!.project, View = photos ? ProjectPage : ModelPage;
  return (<><Header locale={locale} place={{ page: "projects", slug }} over={!!photos} /><View locale={locale} slug={slug} /></>);
}
