import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Advisor from "@/components/Advisor";
import { getResidences, opening, type Residence } from "@/lib/content";
import { locales, t, type Locale } from "@/lib/i18n";
import { formatFact } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = t(locale);
  return {
    title: { absolute: `${d.collection} · BIEL Invest` },
    description: d.openingLine,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/`])) },
    openGraph: { title: `${d.collection} · BIEL Invest`, description: d.openingLine, images: [opening] },
  };
}

/** Three facts for the chapter: bedrooms + the two areas when available. */
function chapterFacts(r: Residence) {
  return r.facts.length >= 4 ? [r.facts[0], r.facts[2], r.facts[3]] : r.facts.slice(0, 3);
}

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = t(locale);
  const residences = getResidences(locale);

  return (
    <main>
      <Header locale={locale} tone="light" />

      {/* Opening */}
      <section className="relative h-[100svh] min-h-[640px] overflow-hidden bg-navy text-white">
        <img src={opening} alt="" className="img-cover absolute inset-0" data-zoom fetchPriority="high" />
        <div className="absolute inset-0 bg-navy/40" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-6 pb-14 md:px-12 md:pb-20">
          <p className="label text-white/75" data-fade data-delay="0.1">
            BIEL Invest · Bodrum
          </p>
          <h1 className="display mt-5 text-[15vw] md:text-[9.5vw]" data-reveal data-delay="0.25">
            <span>{d.collection}</span>
          </h1>
          <div className="mt-6 flex items-end justify-between gap-8 md:mt-8">
            <p className="italic-line max-w-md text-xl text-white/85 md:text-2xl" data-fade data-delay="0.6">
              {d.openingLine}
            </p>
            <span className="label hidden items-center gap-4 text-white/70 md:flex">
              {d.scroll}
              <span className="block h-px w-16 bg-white/60" />
            </span>
          </div>
        </div>
      </section>

      {/* Contents */}
      <section id="collection" className="mx-auto max-w-[1600px] px-6 py-28 md:px-12 md:py-40">
        <div className="grid gap-10 md:grid-cols-12">
          <p className="label text-muted md:col-span-3" data-fade>
            {d.contents}
          </p>
          <ol className="border-t border-line md:col-span-9">
            {residences.map((r) => (
              <li key={r.slug} className="border-b border-line" data-fade>
                <a href={`#${r.slug}`} className="group grid grid-cols-12 items-baseline gap-x-4 gap-y-2 py-6 md:py-8">
                  <span className="label col-span-12 text-muted md:col-span-1">No. {r.number}</span>
                  <span className="display col-span-12 text-2xl transition-colors duration-500 group-hover:text-accent md:col-span-6 md:text-3xl">
                    {r.name}
                  </span>
                  <span className="label col-span-6 text-muted md:col-span-2">{r.area}</span>
                  <span className="col-span-6 text-right text-lg md:col-span-3">{r.price}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Chapters */}
      {residences.map((r, i) => (
        <section key={r.slug} id={r.slug} className="mx-auto max-w-[1600px] scroll-mt-0 px-6 py-14 md:px-12 md:py-24">
          <div className="grid items-center gap-10 md:grid-cols-12 md:gap-16">
            <Link
              href={`/${locale}/${r.slug}/`}
              className={`relative block h-[68svh] overflow-hidden md:col-span-7 md:h-[86svh] ${i % 2 ? "md:order-2" : ""}`}
              data-clip
            >
              <img src={r.cover} alt={r.name} className="img-cover" loading="lazy" decoding="async" data-parallax />
              {r.visualization && (
                <span className="label absolute bottom-4 left-4 bg-paper/90 px-3 py-2 text-ink">{d.visualization}</span>
              )}
            </Link>
            <div className="md:col-span-5">
              <p className="label text-accent" data-fade>
                No. {r.number}
              </p>
              <p className="label mt-3 text-muted" data-fade>
                {r.area} · {r.type}
              </p>
              <h2 className="display mt-8 text-4xl md:text-[3.6vw]" data-reveal>
                <span>{r.name}</span>
              </h2>
              {r.tagline && (
                <p className="italic-line mt-5 text-xl text-muted md:text-2xl" data-fade>
                  {r.tagline}
                </p>
              )}
              <dl className="mt-10 grid grid-cols-3 border-t border-line" data-fade>
                {chapterFacts(r).map((f) => (
                  <div key={f.label} className="pt-5 pr-4">
                    <dt className="label text-muted">{f.label}</dt>
                    <dd className="mt-2 text-xl">{formatFact(f.value, locale)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 border-t border-line pt-5" data-fade>
                <p className="label text-muted">{d.price}</p>
                <p className="mt-2 text-2xl">{r.price}</p>
              </div>
              <Link href={`/${locale}/${r.slug}/`} className="label link-underline mt-10 inline-block pb-1 text-ink" data-fade>
                {d.discover} &nbsp;→
              </Link>
            </div>
          </div>
        </section>
      ))}

      <div className="h-16 md:h-28" />
      <Advisor locale={locale} />
    </main>
  );
}
