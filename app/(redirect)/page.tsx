import { site } from "@/site.config";

export const metadata = { title: site.name, robots: { index: site.indexable, follow: site.indexable } };

/** Static export: send "/" to the default language. */
export default function RootPage() {
  const to = `/${site.defaultLocale}/`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <a href={to}>{site.name}</a>
    </>
  );
}
