import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import { ProjectPage } from "@/components/Pages";
import { isLocale, pictureOf, projects } from "@/lib/content";
import { pageOf } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { locales, site } from "@/site.config";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => projects(locale).map((p) => ({ locale, section: site.pages.projects[locale], slug: p.slug })));
type Props = { params: Promise<{ locale: string; section: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params, p = isLocale(locale) && projects(locale).find((x) => x.slug === slug);
  return p ? pageMeta(locale as "tr", { page: "projects", slug }, { title: p.name, description: p.text, image: pictureOf(slug) }) : {};
}

export default async function Detail({ params }: Props) {
  const { locale, section, slug } = await params;
  if (!isLocale(locale) || pageOf(locale, section) !== "projects" || !projects(locale).some((p) => p.slug === slug)) notFound();
  return (<><Header locale={locale} place={{ page: "projects", slug }} over /><ProjectPage locale={locale} slug={slug} /></>);
}
