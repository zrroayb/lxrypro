import { getMapAreas, getResidences, mapAnchor, terrain } from "@/lib/content";
import { mapCount, residenceCount, t, type Locale } from "@/lib/i18n";
import type { Residence } from "@/lib/content";

/**
 * Home: the 3D map of the Bodrum peninsula (lib/map/scene.ts, started by lib/motion/engine.ts).
 * Nothing here is tied to particular listings: areas and counts come from the data, so a new
 * listing simply adds or grows a pin. Without WebGL, JavaScript or motion, the section shows a
 * still of the map and the same areas as a plain list.
 */
export default function MapScene({ locale }: { locale: Locale }) {
  const d = t(locale);
  const areas = getMapAreas(locale);
  const total = getResidences(locale).length;
  const onMap = areas.reduce((n, a) => n + a.residences.length, 0);

  return (
    <section
      id="collection"
      className="map bg-navy text-white"
      aria-labelledby="map-title"
      data-map
      data-terrain={JSON.stringify({ km: terrain.km, files: terrain.files, seaKm: terrain.seaKm })}
      data-anchor={`${mapAnchor.u.toFixed(5)},${mapAnchor.v.toFixed(5)}`}
    >
      <div className="map-stage" data-map-stage>
        <picture className="map-poster" data-map-poster>
          <source media="(max-width: 767px)" srcSet="/terrain/poster-mobile.jpg" />
          <img src="/terrain/poster-desktop.jpg" alt="" loading="lazy" />
        </picture>
        <div className="map-canvas" data-map-canvas aria-hidden="true" />
        <div className="map-shade" aria-hidden="true" />

        <div className="map-intro">
          <p className="label text-accent-on-navy">{d.mapKicker}</p>
          <h2 id="map-title" className="display map-title">
            {d.mapTitle}
          </h2>
          <p className="italic-line map-line">{d.mapLine}</p>
          <p className="label map-count">{mapCount(locale, onMap, areas.length)}</p>
        </div>

        <div className="map-pins" data-map-pins>
          {areas.map((a, i) => (
            <button
              key={a.key}
              type="button"
              className="map-pin"
              data-pin={a.key}
              data-u={a.u.toFixed(5)}
              data-v={a.v.toFixed(5)}
              style={{ ["--i" as string]: i }}
              aria-controls={`area-${a.key}`}
              aria-expanded="false"
            >
              <span className="map-pin-tag">
                <span>{a.name}</span>
                <span className="map-pin-n">{String(a.residences.length).padStart(2, "0")}</span>
              </span>
              <i className="map-pin-stem" aria-hidden="true" />
              <i className="map-pin-dot" aria-hidden="true" />
            </button>
          ))}
        </div>

        {areas.map((a) => (
          <AreaCard key={a.key} locale={locale} id={`area-${a.key}`} area={a.key} name={a.name} residences={a.residences} />
        ))}
      </div>

      {/* plain version: no JavaScript, no WebGL or reduced motion */}
      <div className="map-list mx-auto max-w-[1600px] px-6 pb-24 md:px-12 md:pb-32">
        <ul className="grid gap-px md:grid-cols-2 xl:grid-cols-3">
          {areas.map((a) => (
            <li key={a.key} className="map-list-area">
              <p className="label text-accent-on-navy">
                {d.area} · {residenceCount(locale, a.residences.length)}
              </p>
              <h3 className="display mt-3 text-3xl">{a.name}</h3>
              <Rows locale={locale} residences={a.residences} />
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 pb-10 md:px-12">
        <a href={`/${locale}/portfolio/`} className="label link-underline pb-1">
          {d.portfolio} · {residenceCount(locale, total)} →
        </a>
        <p className="max-w-[560px] text-[11px] leading-relaxed text-white/40 md:text-right">{d.terrainCredit}</p>
      </div>
    </section>
  );
}

function AreaCard({ locale, id, area, name, residences }: { locale: Locale; id: string; area: string; name: string; residences: Residence[] }) {
  const d = t(locale);
  return (
    <article id={id} className="map-card" data-card={area} role="dialog" aria-modal="false" aria-labelledby={`${id}-title`} hidden>
      <div className="flex items-start justify-between gap-6">
        <p className="label text-accent-on-navy">
          {d.area} · {residenceCount(locale, residences.length)}
        </p>
        <button type="button" className="map-card-close" data-card-close aria-label={d.close}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <h3 id={`${id}-title`} className="display map-card-title" tabIndex={-1}>
        {name}
      </h3>
      <Rows locale={locale} residences={residences} />
      <a href={`/${locale}/portfolio/?area=${area}`} className="label link-underline mt-6 inline-block pb-1">
        {d.allHere} →
      </a>
    </article>
  );
}

function Rows({ locale, residences }: { locale: Locale; residences: Residence[] }) {
  return (
    <ol className="map-rows">
      {residences.map((r) => {
        const [beds, gross] = r.slots;
        const facts = [beds.value && `${beds.value} ${beds.label}`, gross.value].filter(Boolean).join(" · ");
        return (
          <li key={r.slug}>
            <a href={`/${locale}/${r.slug}/`} className="map-row group">
              <span className="label map-row-no">{r.number}</span>
              <span className="map-row-name">
                <span className="transition-colors duration-300 group-hover:text-accent-on-navy">{r.name}</span>
                {facts && <small className="label">{facts}</small>}
              </span>
              <span className="map-row-price">{r.price}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
