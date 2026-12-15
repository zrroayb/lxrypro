import type { Metadata } from "next";
import Header from "@/components/Header";
import Advisor from "@/components/Advisor";
import { getResidences } from "@/lib/content";
import { locales, residenceCount, t, type Locale } from "@/lib/i18n";

/**
 * Every residence, filterable by area and type and sortable by price (lib/motion/engine.ts: portfolio).
 * Built for a growing list: filters come from the data, and without JavaScript all cards simply show.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = t(locale);
  return {
    title: d.portfolio,
    description: d.portfolioLine,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/portfolio/`])) },
  };
}

const areaValue = (r: { areaKey: string | null; area: string }) => r.areaKey ?? r.area.toLowerCase().replace(/\s+/g, "-");

export default async function Portfolio({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = t(locale);
  const residences = getResidences(locale);

  const unique = <T,>(items: T[], key: (i: T) => string) => [...new Map(items.map((i) => [key(i), i])).values()];
  const areas = unique(residences, areaValue).map((r) => ({
    value: areaValue(r),
    label: r.area,
    n: residences.filter((x) => areaValue(x) === areaValue(r)).length,
  }));
  const types = unique(residences, (r) => r.typeKey).map((r) => ({ value: r.typeKey, label: r.type }));
  const counts = Array.from({ length: residences.length + 1 }, (_, n) => residenceCount(locale, n));

  return (
    <main className="bg-paper text-ink">
      <Header locale={locale} path="/portfolio" tone="dark" />

      <section className="mx-auto max-w-[1600px] px-6 pb-28 pt-36 md:px-12 md:pb-40 md:pt-52" data-portfolio data-counts={JSON.stringify(counts)}>
        <p className="label text-accent" data-fade>
          BIEL Invest · {d.collection}
        </p>
        <h1 className="display mt-6 text-[15vw] leading-none md:text-[9vw] xl:text-[150px]" data-reveal>
          <span>{d.portfolio}</span>
        </h1>
        <p className="italic-line mt-6 max-w-xl text-xl text-muted md:text-2xl" data-fade data-delay="0.15">
          {d.portfolioLine}
        </p>

        <div className="pf-bar" data-fade data-delay="0.25">
          <div className="pf-group" role="group" aria-label={d.area}>
            <span className="label pf-group-label">{d.area}</span>
            <button type="button" className="pf-chip" data-filter="area" data-value="all" aria-pressed="true">
              {d.all}
            </button>
            {areas.map((a) => (
              <button key={a.value} type="button" className="pf-chip" data-filter="area" data-value={a.value} aria-pressed="false">
                {a.label} <span className="pf-chip-n">{a.n}</span>
              </button>
            ))}
          </div>
          {types.length > 1 && (
            <div className="pf-group" role="group" aria-label={d.filterType}>
              <span className="label pf-group-label">{d.filterType}</span>
              <button type="button" className="pf-chip" data-filter="type" data-value="all" aria-pressed="true">
                {d.all}
              </button>
              {types.map((ty) => (
                <button key={ty.value} type="button" className="pf-chip" data-filter="type" data-value={ty.value} aria-pressed="false">
                  {ty.label}
                </button>
              ))}
            </div>
          )}
          <div className="pf-tools">
            <label className="pf-sort">
              <span className="label">{d.sort}</span>
              <select data-sort defaultValue="featured">
                <option value="featured">{d.sortDefault}</option>
                <option value="high">{d.sortHigh}</option>
                <option value="low">{d.sortLow}</option>
              </select>
            </label>
            <p className="label pf-count" data-pf-count aria-live="polite">
              {counts[residences.length]}
            </p>
          </div>
        </div>

        <ul className="pf-grid" data-pf-grid>
          {residences.map((r, i) => {
            const [beds, gross, plot] = r.slots;
            return (
              <li
                key={r.slug}
                className="pf-card"
                data-pf-card
                data-area={areaValue(r)}
                data-type={r.typeKey}
                data-price={r.priceValue ?? ""}
                data-order={i}
              >
                <a href={`/${locale}/${r.slug}/`} className="group block">
                  <div className="pf-media" data-clip>
                    <img src={r.cover} alt={r.name} loading={i < 2 ? "eager" : "lazy"} className="img-cover pf-img" />
                    {r.film && (
                      <>
                        <video className="pf-film" data-hover-film src={r.film.src} poster={r.film.poster} muted loop playsInline preload="none" aria-hidden="true" />
                        <span className="label pf-film-note">{d.filmNote}</span>
                      </>
                    )}
                    {r.visualization && <span className="label pf-badge">{d.visualization}</span>}
                  </div>
                  <div className="pf-meta">
                    <p className="label text-muted">
                      No. {r.number} · {r.area} · {r.type}
                    </p>
                    <h2 className="display pf-name transition-colors duration-500 group-hover:text-accent">{r.name}</h2>
                    <dl className="pf-facts">
                      {[beds, gross, plot].map((f) => (
                        <div key={f.label}>
                          <dt className="label text-muted">{f.label}</dt>
                          <dd>{f.value ?? "—"}</dd>
                        </div>
                      ))}
                      <div>
                        <dt className="label text-muted">{d.price}</dt>
                        <dd>{r.price}</dd>
                      </div>
                    </dl>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="pf-empty display" data-pf-empty hidden>
          {d.noResults}
        </p>
      </section>

      <Advisor locale={locale} />
    </main>
  );
}
