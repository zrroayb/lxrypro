import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";
import Showroom from "./Showroom";

export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home;
  return (
    <main id="icerik" className="home">
      <Showroom locale={locale} />

      <section className="wall" data-wall data-dark>
        <div className="wall-view">
          <div className="wall-strip" data-strip style={{ aspectRatio: `${set.wall.long} / ${set.wall.tall}` }}>
            <Shot src="/home/duvar.webp" alt="" />
            <div className="wall-title"><h2>{h.materialsTitle}</h2><p>{h.materialsText}</p></div>
            {h.materials.map(([name, text], i) => {
              const [x, y] = set.wall.notes[i];
              return <p key={name} className="wall-note" style={{ left: `${(x / set.wall.long) * 100}%`, top: `${(y / set.wall.tall) * 100}%` }}><b>{name}</b>{text}</p>;
            })}
          </div>
        </div>
      </section>

      <section className="work">
        <h2>{h.promisesTitle}</h2>
        <dl>{h.promises.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
      </section>

      <section className="end" data-dark>
        <Shot src={`/home/${set.end}.webp`} alt="" />
        <div>
          <h2>{h.endTitle}</h2>
          <p>{h.endText}</p>
          <a className="line-button" href={href(locale, { page: "contact" })}>{d.contactCta}</a>
        </div>
      </section>
    </main>
  );
}
