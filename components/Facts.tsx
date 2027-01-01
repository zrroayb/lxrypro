import { facts } from "@/lib/seo";
import type { Place } from "@/lib/paths";
import type { Locale } from "@/site.config";

/** For search engines, invisible on the page (lib/seo.ts). */
export default function Facts({ locale, place }: { locale: Locale; place?: Place }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts(locale, place)).replace(/</g, "\\u003c") }} />;
}
