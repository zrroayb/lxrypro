import { growOf, projects, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Build from "./Build";
import Gate from "./Gate";
import Shot from "./Shot";
import Showroom from "./Showroom";

/** One question per section: which houses, who are they, how do they work, what do they build with, how do I reach them. Only the gate holds the page while scrolling. */
export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home, nf = new Intl.NumberFormat(locale), contact = href(locale, { page: "contact" });
  return (
    <main id="icerik" className="home">
      <Showroom locale={locale} />

      <section className="trio" data-dark="plain">
        <div className="trio-head"><h2>{h.projects.title}</h2><a className="line-button" href={href(locale, { page: "projects" })}>{h.projects.all}</a></div>
        <div className="trio-list">
          {projects(locale).map((p) => (
            <a key={p.slug} data-grow={growOf(p.slug)} href={href(locale, { page: "projects", slug: p.slug })}>
              <figure data-cursor="go"><Shot src={`/projects/${p.slug}.webp`} alt="" modes /></figure>
              <h3>{p.name}</h3>
              <p>{p.kind}</p>
              <p>{nf.format(p.facts.area)} m² · {p.facts.storeys} {h.projects.storeys}</p>
            </a>
          ))}
        </div>
      </section>

      <Gate locale={locale} />
      <Build locale={locale} />

      <section className="wall" data-wall data-dark="plain">
        <div className="wall-title"><h2>{h.materialsTitle}</h2><p>{h.materialsText}</p></div>
        <div className="wall-view" data-wall-view data-cursor="drag" tabIndex={0} role="region" aria-label={h.materialsTitle}>
          <div className="wall-strip" style={{ aspectRatio: `${set.wall.long} / ${set.wall.tall}` }}>
            <Shot src="/home/duvar.webp" alt="" modes />
            {h.materials.map(([name, text], i) => {
              const [x, y] = set.wall.notes[i];
              return <p key={name} className="wall-note" style={{ left: `${(x / set.wall.long) * 100}%`, top: `${(y / set.wall.tall) * 100}%` }}><b>{name}</b>{text}</p>;
            })}
          </div>
        </div>
        <p className="hint" aria-hidden="true"><i className="slot" data-kind="drag" /></p>
      </section>

      <section className="end" data-dark>
        <Shot src={`${set.end}.webp`} alt="" modes />
        <div>
          <h2>{h.endTitle}</h2>
          <p>{h.endText}</p>
          <a className="pill" href={contact}>{d.contactCta}</a>
          <p className="end-lines">{site.contact.phone} · {site.contact.email}<br /><span>{d.sampleContact}</span></p>
        </div>
      </section>
      <a className="reach" href={contact} data-reach>{d.contactCta}</a>
    </main>
  );
}
