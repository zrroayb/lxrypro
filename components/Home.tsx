import type { CSSProperties } from "react";
import { projects, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";

/** One day passes over the house while the page is scrolled (lib/motion/opening.ts). */
function Opening({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home;
  return (
    <section className="day" data-opening={JSON.stringify(site.home.film)} data-dark>
      <div className="day-view" data-view>
        <picture>
          <source media="(max-width: 767px)" srcSet="/opening/t000.webp" />
          <img src="/opening/d000.webp" alt={h.openingAlt} fetchPriority="high" />
        </picture>
        <canvas aria-hidden="true" />
        <h1 data-title>{d.tagline}</h1>
        <div className="day-texts">{h.day.map((x) => <p key={x} data-line>{x}</p>)}<p className="day-hint" data-hint>{h.hint}</p></div>
        <label className="sun">
          <span className="sr-only">{h.hour}</span>
          <input type="range" min={0} max={1000} defaultValue={0} data-sun />
          <output data-hour>05.45</output>
        </label>
      </div>
    </section>
  );
}

export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home, all = projects(locale);
  return (
    <main id="icerik" className="home">
      <Opening locale={locale} />

      <section className="say">
        <h2>{h.story}</h2>
        <p>{h.storyText}</p>
      </section>

      <section className="full" aria-label={h.projects} data-dark>
        {set.projects.map((slug) => {
          const p = all.find((x) => x.slug === slug)!;
          return (
            <a key={slug} href={href(locale, { page: "projects", slug })}>
              <Shot src={`/home/${slug}.webp`} alt="" />
              <h2>{p.name}</h2>
              <p>{p.kind}<span>{h.see}</span></p>
            </a>
          );
        })}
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
