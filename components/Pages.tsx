import { pictureOf, projects, t, viewOf, type Project } from "@/lib/content";
import { href } from "@/lib/paths";
import { levelOf } from "@/lib/three/building";
import { models } from "@/lib/three/projects";
import { site, type Locale } from "@/site.config";
import Elevation from "./Elevation";

/** A project picture that grows into the page it leads to (lib/motion/engine.ts, data-grow). */
function Card({ p, locale, eager }: { p: Project; locale: Locale; eager?: boolean }) {
  return (
    <a className="card" href={href(locale, { page: "projects", slug: p.slug })} data-grow>
      <span className="card-picture"><img src={pictureOf(p.slug)} alt="" width={1600} height={1200} loading={eager ? "eager" : "lazy"} decoding="async" /></span>
      <span className="card-name">{p.name}</span>
      <span className="muted">{p.kind}</span>
    </a>
  );
}

export function ProjectsPage({ locale }: { locale: Locale }) {
  const d = t(locale).projectsPage;
  return (
    <main id="icerik">
      <div className="intro"><h1>{d.title}</h1><p>{d.lead}</p></div>
      <div className="cards">{projects(locale).map((p, i) => <Card key={p.slug} p={p} locale={locale} eager={!i} />)}</div>
    </main>
  );
}

export function ProjectPage({ locale, slug }: { locale: Locale; slug: string }) {
  const d = t(locale), list = projects(locale), i = list.findIndex((p) => p.slug === slug), p = list[i], next = list[(i + 1) % list.length];
  const { blocks, views } = models[slug], nf = new Intl.NumberFormat(locale);
  const area = blocks.reduce((s, { b }) => s + b.storeys.reduce((a, f) => a + (f.x1 - f.x0) * (f.z1 - f.z0), 0), 0);
  const height = Math.max(...blocks.map(({ b }) => levelOf(b, b.storeys.length)));
  const storeys = blocks.map(({ b }) => b.storeys.length).join(" + ");
  const facts: [string, string][] = [[d.facts.kind, p.kind], [d.facts.storeys, storeys], [d.facts.height, `${nf.format(+height.toFixed(1))} m`], [d.facts.area, `${nf.format(Math.round(area / 10) * 10)} m²`]];
  return (
    <main id="icerik">
      <img className="hero" src={pictureOf(slug)} alt={p.text} width={1600} height={1200} fetchPriority="high" decoding="sync" />
      <div className="project">
        <div>
          <h1>{p.name}</h1>
          <p className="lead">{p.text}</p>
        </div>
        <dl>
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <p className="muted small">{d.facts.note}</p>
        </dl>
      </div>
      {views.slice(1).map((_, k) => (
        <div key={k} className={k % 2 ? "part part-left" : "part"}>
          <p>{p.body[k]}</p>
          <figure>
            <img src={viewOf(slug, k + 1)} alt={p.captions[k]} width={1600} height={1200} loading="lazy" decoding="async" />
            <figcaption className="muted small">{p.captions[k]}</figcaption>
          </figure>
        </div>
      ))}
      <figure className="drawing">
        <Elevation slug={slug} label={`${p.name}, ${d.facts.elevation}`} />
        <figcaption className="muted small">{d.facts.elevation}</figcaption>
      </figure>
      <section className="next">
        <h2>{d.next}</h2>
        <Card p={next} locale={locale} />
      </section>
    </main>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const d = t(locale), a = d.aboutPage;
  return (
    <main id="icerik">
      <div className="intro"><h1>{a.title}</h1><p>{a.lead}</p></div>
      <picture className="wide">
        <source media="(max-width: 767px)" srcSet="/stills/rise-mobile.webp" width={780} height={1688} />
        <img src="/stills/rise-desktop.webp" alt={d.story.rise.alt} width={1600} height={1000} fetchPriority="high" />
      </picture>
      <div className="prose">{a.text.map((x) => <p key={x}>{x}</p>)}</div>
      <section className="steps">
        <h2>{a.stepsTitle}</h2>
        <ol>{a.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>
      <p className="cta"><a className="button" href={href(locale, { page: "contact" })}>{d.contactCta}</a></p>
    </main>
  );
}

export function ContactPage({ locale }: { locale: Locale }) {
  const d = t(locale), c = d.contactPage;
  // the fields have no name attribute on purpose: a demo must not send anything, with or without scripts
  return (
    <main id="icerik">
      <div className="intro"><h1>{c.title}</h1><p>{c.lead}</p></div>
      <div className="contact-page">
        <form data-demo-form data-sent={c.sent} data-missing={c.missing} noValidate>
          <p className="notice">{c.formNote}</p>
          <label>{c.name}<input type="text" autoComplete="name" required /></label>
          <label>{c.email}<input type="email" autoComplete="email" required /></label>
          <label>{c.kind}<select>{c.kinds.map((k) => <option key={k}>{k}</option>)}</select></label>
          <label>{c.message}<textarea rows={5} /></label>
          <button className="button" type="submit">{c.send}</button>
          <p className="result" role="status" data-result />
        </form>
        <dl>
          <div><dt>{c.emailLabel}</dt><dd>{site.contact.email}</dd></div>
          <div><dt>{c.phoneLabel}</dt><dd>{site.contact.phone}</dd></div>
          <p className="muted small">{d.sampleContact}</p>
        </dl>
      </div>
    </main>
  );
}
