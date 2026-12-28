import { collection, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";

/** The first screen: house models side by side in a dark room. Drag, arrow keys or buttons move the row; the middle one comes closer. */
export default function Showroom({ locale }: { locale: Locale }) {
  const d = t(locale), s = d.home.show, list = collection(locale);
  return (
    <section className="show" aria-label={s.title} data-dark="plain" data-show={JSON.stringify({ ...site.home.show, slugs: list.map((m) => m.slug) })}>
      <h1 className="sr">{d.tagline}</h1>
      {/* the first model as it waits in the dark: painted before any script runs, then the lamp comes on (lib/motion/show.ts) */}
      <img className="show-first" src="/home/ilk.webp" alt="" width={1000} height={700} fetchPriority="high" data-first />
      <canvas aria-hidden="true" data-cursor="drag" />
      <p className="hint" aria-hidden="true"><i className="slot" data-kind="drag" /><span>{s.drag}</span></p>
      <ul className="show-list" aria-live="polite">
        {list.map((m) => (
          <li key={m.slug} data-model>
            {["", "-ay"].map((x) => <img key={x} className={x ? "by-night" : "by-day"} src={`/koleksiyon/${m.slug}${x}.webp`} alt={`${m.name}, ${s.of}`} width={1000} height={700} loading="lazy" decoding="async" />)}
            <div className="show-cap"><h2>{m.name}</h2><p>{m.kind} · {d.status[m.status]}</p><button type="button" data-open><span>{s.open}</span></button></div>
            <div className="show-more">
              <h2>{m.name}</h2>
              <p>{m.text}</p>
              <dl><div><dt>{s.storeys}</dt><dd>{m.storeys}</dd></div><div><dt>{s.area}</dt><dd>{m.area} m²</dd></div></dl>
              <p className="show-links"><a className="line-button" href={href(locale, { page: "projects", slug: m.page })}>{s.project}</a>{m.status !== "done" && <a className="line-button" href={`${href(locale, { page: "contact" })}?ev=${m.page}#yazin`}>{s.design}</a>}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="show-nav">
        <button type="button" aria-label={s.prev} data-go="-1"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M19 5 9 15l10 10" /></svg></button>
        <button type="button" aria-label={s.next} data-go="1"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="m11 5 10 10-10 10" /></svg></button>
      </div>
      <button type="button" className="show-back" data-back><span>{s.close}</span></button>
      <p className="show-turn"><i className="slot" data-kind="drag" aria-hidden="true" /><span>{s.turn}</span></p>
    </section>
  );
}
