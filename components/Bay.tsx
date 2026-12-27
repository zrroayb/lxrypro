import { collection, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";

/**
 * The home page's 3D bay. The canvas stands still behind the page; the chapters below it move its camera (lib/motion/bay.ts):
 * fly in, go from house to house, open one floor by floor, and at the end the empty plot. `children` is the solid page in between.
 */
export default function Bay({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const d = t(locale), h = d.home, s = h.bay, list = collection(locale), contact = href(locale, { page: "contact" });
  return (
    <div className="bay" data-bay={JSON.stringify({ ...site.home.bay, slugs: list.map((m) => m.slug) })}>
      <div className="bay-view">
        <picture>
          <source media="(max-width: 767px)" srcSet="/dunya/ilk-small.webp" />
          <img src="/dunya/ilk.webp" alt={h.stillAlt} fetchPriority="high" />
        </picture>
        <canvas aria-hidden="true" />
      </div>
      <section className="bay-fly" data-fly data-dark>
        <div className="bay-first"><h1>{d.tagline}</h1><p>{h.lead}</p><p className="bay-cue" aria-hidden="true">{h.scroll}</p></div>
      </section>
      <div className="bay-stay" data-dark>
        <section className="bay-row" aria-label={s.title} data-row>
          <ul className="bay-list" aria-live="polite">
            {list.map((m) => (
              <li key={m.slug} data-model>
                <img src={`/dunya/ev-${m.slug}.webp`} alt="" width={1200} height={750} loading="lazy" decoding="async" />
                <div className="bay-cap">
                  <h2>{m.name}</h2><p>{m.kind}</p>
                  {m.area ? <button type="button" data-open><span>{s.open}</span></button> : <a className="line-button" style={{ marginTop: 0 }} href={contact}>{s.design}</a>}
                </div>
                {m.area > 0 && (
                  <div className="bay-more">
                    <h2>{m.name}</h2>
                    <p>{m.text}</p>
                    <dl><div><dt>{s.storeys}</dt><dd>{m.storeys}</dd></div><div><dt>{s.area}</dt><dd>{m.area} m²</dd></div></dl>
                    <a className="line-button" href={m.project ? href(locale, { page: "projects", slug: m.project }) : contact}>{m.project ? s.project : s.design}</a>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="bay-nav">
            <button type="button" aria-label={s.prev} data-go="-1"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M19 5 9 15l10 10" /></svg></button>
            <button type="button" aria-label={s.next} data-go="1"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="m11 5 10 10-10 10" /></svg></button>
          </div>
          <p className="bay-turn">{s.turn}</p>
          <button type="button" className="bay-back" data-back><span>{s.close}</span></button>
        </section>
      </div>
      <section className="bay-open" data-unfold data-dark>
        <div className="bay-floors">
          <h2>{h.floorsTitle}</h2>
          {h.floors.map(([name, text]) => <div key={name} data-floor><div><h3>{name}</h3><p>{text}</p></div></div>)}
        </div>
      </section>
      <div className="solid" data-solid>{children}</div>
      <section className="bay-end" data-end data-dark>
        <div>
          <h2>{h.endTitle}</h2>
          <p>{h.endText}</p>
          <a className="line-button" href={contact}>{d.contactCta}</a>
        </div>
      </section>
    </div>
  );
}
