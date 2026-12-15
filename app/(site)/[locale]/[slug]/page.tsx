import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Advisor from "@/components/Advisor";
import { getResidence, slugs } from "@/lib/content";
import { formatNumber, intlLocale, splitNumber } from "@/lib/format";
import { locales, t, type Locale } from "@/lib/i18n";

type Params = { locale: Locale; slug: string };
type Img = { src: string; w: number; h: number };

export const dynamicParams = false;
export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = getResidence(locale, slug);
  if (!found) return {};
  const r = found.residence;
  const description = r.overview[0]?.slice(0, 160);
  return {
    title: r.name,
    description,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/${slug}/`])) },
    openGraph: { title: `${r.name} · BIEL Invest`, description, images: [r.cover] },
  };
}

const isLandscape = (i: Img) => i.w > i.h;

/** Editorial rhythm: landscapes alternate full-width and pairs; portraits alternate rows of 2 and 3. */
function galleryRows(images: Img[]) {
  const rows: Img[][] = [];
  let i = 0;
  let land = 0;
  let port = 0;
  while (i < images.length) {
    if (isLandscape(images[i])) {
      const pair = land++ % 2 === 1 && images[i + 1] && isLandscape(images[i + 1]);
      rows.push(pair ? [images[i], images[i + 1]] : [images[i]]);
      i += pair ? 2 : 1;
    } else {
      const size = port++ % 2 === 0 ? 2 : 3;
      const group: Img[] = [];
      while (group.length < size && i < images.length && !isLandscape(images[i])) group.push(images[i++]);
      rows.push(group);
    }
  }
  return rows;
}

const factCols: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" };
const rowCols: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

export default async function ResidencePage({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  const found = getResidence(locale, slug);
  if (!found) notFound();
  const { residence: r, next } = found;
  const d = t(locale);

  return (
    <main>
      <Header locale={locale} path={`/${slug}`} tone="split" />

      {/* Cover */}
      <section className="grid min-h-[100svh] bg-paper md:grid-cols-12">
        <div className="flex flex-col justify-end px-6 pt-32 pb-12 md:col-span-5 md:px-12 md:pb-16">
          <Link href={`/${locale}/#${slug}`} className="label link-underline self-start pb-1 text-muted">
            ← {d.collection}
          </Link>
          <p className="label mt-12 text-accent" data-fade>
            No. {r.number} · {r.area} · {r.type}
          </p>
          <h1 className="display mt-6 text-5xl md:text-[4.4vw]" data-reveal data-delay="0.15">
            <span>{r.name}</span>
          </h1>
          {r.tagline && (
            <p className="italic-line mt-6 text-xl text-muted md:text-2xl" data-fade data-delay="0.4">
              {r.tagline}
            </p>
          )}
          <div className="mt-12 flex items-end justify-between gap-6 border-t border-line pt-6" data-fade data-delay="0.5">
            <div>
              <p className="label text-muted">{d.price}</p>
              <p className="mt-2 text-2xl md:text-3xl">{r.price}</p>
            </div>
            {r.reference && (
              <p className="label text-muted">
                {d.reference} {r.reference}
              </p>
            )}
          </div>
        </div>
        <div className="relative h-[78svh] overflow-hidden md:col-span-7 md:h-auto">
          <img src={r.cover} alt={r.name} className="img-cover absolute inset-0" data-zoom fetchPriority="high" />
          {r.visualization && (
            <span className="label absolute bottom-4 left-4 bg-paper/90 px-3 py-2 text-ink">{d.visualization}</span>
          )}
        </div>
      </section>

      {/* At a Glance */}
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-[1600px] px-6 py-20 md:px-12 md:py-28">
          <p className="label text-accent-on-navy" data-fade>
            {d.atAGlance}
          </p>
          <dl className={`mt-12 grid grid-cols-2 gap-y-12 ${factCols[Math.min(r.facts.length, 4)]}`}>
            {r.facts.map((f) => {
              const num = splitNumber(f.value);
              return (
                <div key={f.label} className="border-l border-white/15 pl-6" data-fade>
                  <dt className="label text-white/55">{f.label}</dt>
                  <dd className="display mt-4 text-5xl md:text-7xl">
                    {num ? (
                      <>
                        <span data-count data-to={num.n} data-locale={intlLocale(locale)}>
                          {formatNumber(num.n, locale)}
                        </span>
                        {num.unit && <span className="ml-2 text-xl text-white/60 md:text-2xl">{num.unit}</span>}
                      </>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* Overview */}
      <section className="mx-auto grid max-w-[1600px] gap-10 px-6 py-28 md:grid-cols-12 md:px-12 md:py-40">
        <p className="label text-muted md:col-span-3" data-fade>
          {d.overview}
        </p>
        <div className="space-y-7 md:col-span-8">
          {r.overview.map((p, i) => (
            <p key={i} className={i === 0 ? "display text-2xl leading-snug md:text-[2.1rem]" : "max-w-3xl text-lg leading-relaxed text-muted"} data-fade>
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* Highlights */}
      {r.highlights.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-6 pb-28 md:px-12 md:pb-40">
          <div className="grid gap-10 md:grid-cols-12">
            <p className="label text-muted md:col-span-3" data-fade>
              {d.highlights}
            </p>
            <ol className="grid gap-x-10 md:col-span-9 md:grid-cols-3">
              {r.highlights.map((h, i) => (
                <li key={h} className="border-t border-line py-6" data-fade>
                  <span className="label text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <p className="mt-3 text-xl">{h}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Gallery */}
      <section className="mx-auto max-w-[1600px] px-6 md:px-12">
        <div className="mb-10 flex items-baseline justify-between">
          <p className="label text-muted" data-fade>
            {d.gallery}
          </p>
          {r.visualization && <p className="label text-muted">{d.visualization}</p>}
        </div>
        <div className="space-y-4 md:space-y-6">
          {galleryRows(r.images.filter((img) => !r.cover.endsWith(img.src))).map((row, ri) => (
            <div key={ri} className={`grid gap-4 md:gap-6 ${rowCols[row.length]}`}>
              {row.map((img) => (
                <div
                  key={img.src}
                  className={`overflow-hidden bg-line ${row.length === 1 && !isLandscape(img) ? "mx-auto w-full md:w-1/2" : ""}`}
                  style={{ aspectRatio: isLandscape(img) ? (row.length === 1 ? "16 / 9" : "4 / 3") : "3 / 4" }}
                  data-clip
                >
                  <img src={img.src} alt="" className="img-cover" loading="lazy" decoding="async" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Specifications */}
      <section className="mx-auto grid max-w-[1600px] gap-10 px-6 py-28 md:grid-cols-12 md:px-12 md:py-40">
        <p className="label text-muted md:col-span-3" data-fade>
          {d.specs}
        </p>
        <ul className="grid gap-x-10 md:col-span-9 md:grid-cols-3">
          {r.specs.map((s) => (
            <li key={s} className="border-b border-line py-4 text-lg" data-fade>
              {s}
            </li>
          ))}
        </ul>
      </section>

      {/* Next residence */}
      <Link href={`/${locale}/${next.slug}/`} className="group relative block h-[72svh] overflow-hidden bg-navy text-white">
        <img src={next.cover} alt={next.name} className="img-cover absolute inset-0 transition-transform duration-[1.6s] ease-out group-hover:scale-[1.03]" loading="lazy" />
        <div className="absolute inset-0 bg-navy/45" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-6 pb-14 md:px-12 md:pb-20">
          <p className="label text-white/75">
            {d.next} · No. {next.number}
          </p>
          <p className="display mt-5 text-4xl md:text-7xl" data-reveal>
            <span>{next.name}</span>
          </p>
          <p className="label mt-6 text-white/70">
            {next.area} · {next.price}
          </p>
        </div>
      </Link>

      <Advisor locale={locale} />
    </main>
  );
}
