import { projects, t, type Project } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";

function Panel({ p, locale, see }: { p: Project; locale: Locale; see: string }) {
  return (
    <a className="panel" href={href(locale, { page: "projects", slug: p.slug })}>
      <Shot src={`/home/${p.slug}.webp`} alt="" />
      <span className="panel-text">
        <h2>{p.name}</h2>
        <span>{p.kind}<u>{see}</u></span>
      </span>
    </a>
  );
}

/**
 * One take: the slices of the house join, the camera walks from the garden into the living room and up to a picture
 * on the wall. The picture opens to the full screen and is the first project (lib/motion/opening.ts).
 */
function Opening({ locale, first }: { locale: Locale; first: Project }) {
  const d = t(locale), h = d.home;
  return (
    <section className="walk" data-opening={JSON.stringify(site.home.film)} data-dark>
      <div className="walk-view" data-view>
        <picture>
          <source media="(max-width: 767px)" srcSet="/opening/t000.webp" />
          <img src="/opening/d000.webp" alt={h.openingAlt} fetchPriority="high" data-still />
        </picture>
        <canvas aria-hidden="true" />
        <h1 data-title>{d.tagline}</h1>
        {h.walk.map(([title, text]) => <div key={title} className="walk-text" data-line><h2>{title}</h2><p>{text}</p></div>)}
        <div className="walk-picture" data-picture><Panel p={first} locale={locale} see={h.see} /></div>
      </div>
    </section>
  );
}

export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home, all = projects(locale), list = set.projects.map((slug) => all.find((x) => x.slug === slug)!);
  return (
    <main id="icerik" className="home">
      <Opening locale={locale} first={list[0]} />
      <section className="full" aria-label={h.projects} data-dark>
        {list.slice(1).map((p) => <Panel key={p.slug} p={p} locale={locale} see={h.see} />)}
      </section>

      <section className="touch">
        <div><h2>{h.materialsTitle}</h2><p>{h.materialsText}</p></div>
        {set.materials.map((n, i) => (
          <figure key={n} data-reveal>
            <div><Shot src={`/photos/${n}.webp`} alt="" /></div>
            <figcaption><b>{h.materials[i][0]}</b>{h.materials[i][1]}</figcaption>
          </figure>
        ))}
      </section>

      <section className="work">
        <h2>{h.promisesTitle}</h2>
        <dl>{h.promises.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
      </section>

      <section className="work">
        <h2>{h.roadTitle}</h2>
        <ol>{h.road.map((r) => <li key={r.title}><h3>{r.title}</h3><p>{r.text}</p></li>)}</ol>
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
