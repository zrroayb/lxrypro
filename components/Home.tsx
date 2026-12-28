import { growOf, projects, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import DayNight from "./DayNight";
import Facade from "./Facade";
import Floors from "./Floors";
import Shot from "./Shot";
import Showroom from "./Showroom";

export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home;
  return (
    <main id="icerik" className="home">
      <Showroom locale={locale} />
      <Floors locale={locale} />

      <section className="tales" data-dark="plain">
        <h2>{h.projectsTitle}</h2>
        {projects(locale).map((p) => (
          <a key={p.slug} className="tale" data-grow={growOf(p.slug)} href={href(locale, { page: "projects", slug: p.slug })}>
            <figure data-deep data-cursor="go"><Shot src={`/projects/${p.slug}.webp`} alt="" modes /></figure>
            <div><h3>{p.name}</h3><p>{p.text}</p><u>{h.see}</u></div>
          </a>
        ))}
      </section>

      <DayNight src={`/projects/${set.dayNight}.webp`} name={projects(locale).find((p) => set.dayNight.startsWith(p.slug))?.name ?? ""} words={d.dayNight} />

      <Facade locale={locale} />

      <section className="wall" data-wall data-dark="plain">
        <div className="wall-view">
          <div className="wall-strip" data-strip style={{ aspectRatio: `${set.wall.long} / ${set.wall.tall}` }}>
            <Shot src="/home/duvar.webp" alt="" modes />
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
        <Shot src={`/home/${set.end}.webp`} alt="" modes />
        <div>
          <h2>{h.endTitle}</h2>
          <p>{h.endText}</p>
          <a className="line-button" href={href(locale, { page: "contact" })}>{d.contactCta}</a>
        </div>
      </section>
    </main>
  );
}
