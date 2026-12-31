import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Gate from "./Gate";
import Rise from "./Rise";
import Reach, { Ways } from "./Reach";
import Shot from "./Shot";
import Showroom from "./Showroom";
import { Word, Works } from "./Work";

/** A construction company first: the building goes up, what they build, how they work. The houses follow as the result of it. */
export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home;
  return (
    <main id="icerik" className="home">
      <Rise locale={locale} />
      <Works locale={locale} />
      <Word locale={locale} />

      <div className="result-head" id="evler"><h2>{h.projects.title}</h2><a className="line-button" href={href(locale, { page: "projects" })}>{h.projects.all}</a></div>
      <Showroom locale={locale} />
      <Gate locale={locale} />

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
          <div className="ways"><Ways locale={locale} /></div>
          <p className="end-lines">{site.contact.phone} · {site.contact.email}<br /><span>{d.sampleContact}</span></p>
        </div>
      </section>
      <Reach locale={locale} />
    </main>
  );
}
