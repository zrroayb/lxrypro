import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Facts from "@/components/Facts";
import BrandPage from "@/components/Brand";
import { AboutPage, ContactPage, ProjectsPage } from "@/components/Pages";
import { CookiesPage, PrivacyPage } from "@/components/Legal";
import { isLocale } from "@/lib/content";
import { pageOf } from "@/lib/paths";
import { pageMeta } from "@/lib/seo";
import { locales, site, type PageKey } from "@/site.config";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((locale) => Object.values(site.pages).map((p) => ({ locale, section: p[locale] })));
type Props = { params: Promise<{ locale: string; section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section } = await params, page = isLocale(locale) && pageOf(locale, section);
  if (!page) return {};
  return pageMeta(locale, { page });
}

const VIEW = { projects: ProjectsPage, brand: BrandPage, about: AboutPage, contact: ContactPage, privacy: PrivacyPage, cookies: CookiesPage } satisfies Record<PageKey, unknown>;
export default async function Section({ params }: Props) {
  const { locale, section } = await params;
  if (!isLocale(locale)) notFound();
  const page = pageOf(locale, section);
  if (!page) notFound();
  const View = VIEW[page];
  return (<><Header locale={locale} place={{ page }} /><Facts locale={locale} place={{ page }} /><View locale={locale} /></>);
}
