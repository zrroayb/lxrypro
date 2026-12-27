import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import BrandPage from "@/components/Brand";
import { AboutPage, ContactPage, ProjectsPage } from "@/components/Pages";
import { isLocale, t } from "@/lib/content";
import { pageOf } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { locales, site, type PageKey } from "@/site.config";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => Object.values(site.pages).map((p) => ({ locale, section: p[locale] })));
type Props = { params: Promise<{ locale: string; section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section } = await params, page = isLocale(locale) && pageOf(locale, section);
  if (!page) return {};
  const d = t(locale), x = { projects: d.projectsPage, brand: d.brandPage, about: d.aboutPage, contact: d.contactPage }[page];
  return pageMeta(locale, { page }, { title: x.title, description: x.lead });
}

const VIEW = { projects: ProjectsPage, brand: BrandPage, about: AboutPage, contact: ContactPage } satisfies Record<PageKey, unknown>;
export default async function Section({ params }: Props) {
  const { locale, section } = await params;
  if (!isLocale(locale)) notFound();
  const page = pageOf(locale, section);
  if (!page) notFound();
  const View = VIEW[page];
  return (<><Header locale={locale} place={{ page }} /><View locale={locale} /></>);
}
