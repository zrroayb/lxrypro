import { collection, pictureOf, projects, storeysOf, t, viewOf, type Model } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import DayNight from "./DayNight";
import House from "./House";
import Picture from "./Picture";
import Plan from "./Plan";
import Reach, { Ways } from "./Reach";
import Shot from "./Shot";

/** All our houses; the buttons above them show one status at a time (lib/motion/engine.ts, data-homes). */
export function ProjectsPage({ locale }: { locale: Locale }) {
  const d = t(locale), w = d.projectsPage, list = collection(locale), of = (s: string) => list.filter((m) => m.status === s).length;
  return (
    <main id="icerik">
      <div className="intro homes-top"><h1>{w.title}</h1><p>{w.lead}</p></div>
      <section data-homes>
        <div className="pick" role="group" aria-label={w.filter}>
          <button type="button" aria-pressed="true" data-pick="">{w.all} <small>{list.length}</small></button>
          {(["sale", "building", "done"] as const).map((s) => <button key={s} type="button" aria-pressed="false" data-pick={s}>{d.status[s]} <small>{of(s)}</small></button>)}
        </div>
        <div className="houses">{list.map((m) => <House key={m.slug} m={m} locale={locale} ask />)}</div>
      </section>
      <Reach locale={locale} />
    </main>
  );
}

/** Below every house: how to ask about this one. */
function Ask({ m, locale }: { m: Model; locale: Locale }) {
  const d = t(locale), gone = m.status === "done"; // already lived in: ask for one like it
  return (
    <section className="ask" data-away>
      <h2>{gone ? d.ask.like : d.ask.title}</h2>
      <p>{gone ? d.ask.likeText : d.ask.text}</p>
      <div className="ways"><Ways locale={locale} house={gone ? "arsa" : m.page} name={m.name} /></div>
      {!site.contact.live && <p className="muted small">{d.sampleContact}</p>}
    </section>
  );
}

function Next({ m, locale }: { m: Model; locale: Locale }) {
  const list = collection(locale), next = list[(list.findIndex((x) => x.slug === m.slug) + 1) % list.length];
  return <section className="next"><h2>{t(locale).next}</h2><House m={next} locale={locale} /></section>;
}

function Turn({ m, locale, children }: { m: Model; locale: Locale; children?: React.ReactNode }) {
  const d = t(locale), { frames, rest, sheet } = site.home.show, alt = `${m.name}, ${d.home.show.of}`;
  return (
    <section className={children ? "turn turn-top" : "turn"} data-turn={JSON.stringify({ slug: m.slug, frames, rest, sheet })}>
      {children ?? <h2>{d.projectModel.title}</h2>}
      <div className="turn-view">
        {["", "-ay"].map((x) => <img key={x} className={x ? "by-night" : "by-day"} src={`/koleksiyon/${m.slug}${x}.webp`} alt={alt} width={1000} height={700} loading={children ? "eager" : "lazy"} decoding="async" />)}
        <canvas data-cursor="drag" tabIndex={0} role="img" aria-label={alt} />
      </div>
      <p className="turn-hint"><i className="slot" data-kind="drag" aria-hidden="true" /><span>{d.home.show.turn}</span></p>
    </section>
  );
}

/** A house without photographs yet: its model is the picture. */
export function ModelPage({ locale, slug }: { locale: Locale; slug: string }) {
  const d = t(locale), m = collection(locale).find((x) => x.page === slug)!, nf = new Intl.NumberFormat(locale);
  const facts = [[d.facts.status, d.status[m.status]], [d.facts.kind, m.kind], [d.facts.storeys, m.storeys], [d.facts.area, `${nf.format(m.area)} m²`]];
  return (
    <main id="icerik">
      <Turn m={m} locale={locale}><h1>{m.name}</h1><p className="muted">{m.kind} · {nf.format(m.area)} m² · {d.status[m.status]}</p></Turn>
      <div className="project" id="ozet">
        <p className="lead">{m.text}</p>
        <div><dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p className="muted small note">{d.facts.note}</p></div>
      </div>
      <Plan m={m} locale={locale} />
      <Ask m={m} locale={locale} />
      <Next m={m} locale={locale} />
      <Reach locale={locale} house={m.page} name={m.name} />
    </main>
  );
}

export function ProjectPage({ locale, slug }: { locale: Locale; slug: string }) {
  const d = t(locale), p = projects(locale).find((x) => x.slug === slug)!;
  const m = collection(locale).find((x) => x.project === slug)!, walk = site.walks[slug];
  const nf = new Intl.NumberFormat(locale), f = p.facts;
  const facts: [string, string][] = [[d.facts.status, d.status[m.status]], [d.facts.kind, p.kind], [d.facts.storeys, String(f.storeys)], [d.facts.height, `${nf.format(f.height)} m`], [d.facts.area, `${nf.format(f.area)} m²`]];
  const brief = `${p.kind} · ${nf.format(f.area)} m² · ${storeysOf(locale, f.storeys)} · ${d.status[m.status]}`;
  return (
    <main id="icerik">
      {walk ? (
        <section className="walk" data-dark data-walk={JSON.stringify(walk)}>
          <div className="hero-box">
            <Picture className="hero" src={pictureOf(slug)} alt={`${p.name}, ${p.kind}, Bodrum`} hero />
            <video className="hero" muted playsInline preload="none" tabIndex={-1} aria-hidden="true" />
            <div className="walk-last" aria-hidden="true"><Picture className="hero" src={viewOf(slug, 1)} alt="" /></div>
            <div className="walk-title"><h1>{p.name}</h1><p className="cover-facts">{brief}<a href="#ozet">{d.toFacts}</a></p><button type="button" className="walk-go" data-walk-go><i className="slot" data-kind="down" aria-hidden="true" /><span>{d.walkIn[walk.words ?? "in"]}</span></button></div>
            <p className="walk-text">{p.body[0]}</p>
          </div>
        </section>
      ) : (
        <div className="hero-box" data-dark>
          <Picture className="hero" src={pictureOf(slug)} alt={`${p.name}, ${p.kind}, Bodrum`} hero />
          <div className="cover-name"><h1>{p.name}</h1><p className="cover-facts">{brief}</p></div>
        </div>
      )}
      <div className="project" id="ozet">
        <p className="lead">{p.text}</p>
        <div>
        <dl>
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="muted small note">{d.facts.note}</p>
        </div>
      </div>
      {p.body.map((text, k) => (
        <div key={k} className={`part${k % 2 ? " part-left" : ""}${walk && !k ? " walk-part" : ""}`}>
          <p>{text}</p>
          <figure>
            <Picture src={viewOf(slug, k + 1)} alt={p.captions[k]} />
            <figcaption className="muted small">{p.captions[k]}</figcaption>
          </figure>
        </div>
      ))}
      <Plan m={m} locale={locale} />
      <DayNight src={pictureOf(slug)} name={p.name} words={d.dayNight} />
      <Turn m={m} locale={locale} />
      <Ask m={m} locale={locale} />
      <Next m={m} locale={locale} />
      <Reach locale={locale} house={m.status === "done" ? "arsa" : slug} name={p.name} />
    </main>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const d = t(locale), a = d.aboutPage;
  return (
    <main id="icerik">
      <div className="intro"><h1>{a.title}</h1><p>{a.lead}</p></div>
      <div className="wide"><Shot src="/photos/teras.webp" alt={a.alt} eager modes night={{ src: viewOf("koy-evi", 3).replace(".webp", "-gece.webp"), alt: a.altNight }} /></div>
      <div className="prose">{a.text.map((x) => <p key={x}>{x}</p>)}</div>
      <section className="steps">
        <h2>{a.stepsTitle}</h2>
        <ol>{a.steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>
      <section className="steps faq">
        <h2>{a.faqTitle}</h2>
        <div>{a.faq.map((q) => <details key={q.q}><summary>{q.q}<i aria-hidden="true" /></summary><p>{q.a}</p></details>)}</div>
      </section>
      <p className="cta"><a className="button" href={href(locale, { page: "contact" })}>{d.contactCta}</a></p>
      <p className="muted small credit"><a href="https://creativecommons.org/licenses/by/4.0/">{a.credit}</a></p>
      <Reach locale={locale} />
    </main>
  );
}

export function ContactPage({ locale }: { locale: Locale }) {
  const d = t(locale), c = d.contactPage;
  // the fields have no name attribute on purpose: a demo must not send anything, with or without scripts
  return (
    <main id="icerik">
      <div className="intro"><h1>{c.title}</h1><p>{c.lead}</p></div>
      <div className="contact-grid">
      <div className="ways contact-ways" id="telefon">
        <Ways locale={locale} here />
        <dl><div><dt>{c.phoneLabel}</dt><dd>{site.contact.phone}</dd></div><div><dt>{c.emailLabel}</dt><dd>{site.contact.email}</dd></div></dl>
        {!site.contact.live && <p className="muted small" role="status" data-sample={d.ask.demo}>{d.sampleContact}</p>}
      </div>
      <div className="contact-page" id="yazin">
        <form data-demo-form data-sent={c.sent} data-missing={c.missing} data-unread={c.unread} noValidate>
          <p className="notice">{c.formNote}</p>
          <label>{c.house}<select data-house><option value="">{c.undecided}</option>{collection(locale).filter((m) => m.status !== "done").map((m) => <option key={m.page} value={m.page}>{m.name}</option>)}<option value="arsa">{c.own}</option></select></label>
          <label>{c.name}<input type="text" autoComplete="name" required /></label>
          <label>{c.reach}<input type="text" inputMode="email" autoComplete="tel" required data-reachable /></label>
          <label>{c.message}<textarea rows={4} /></label>
          {/* not a consent: it only records that the notice was read, so it must never say "I accept" */}
          <label className="tick"><input type="checkbox" required /><span>{c.read[0]}<a href={href(locale, { page: "privacy" })} target="_blank" rel="noopener">{c.read[1]}<span className="sr"> {c.newTab}</span></a>{c.read[2]}</span></label>
          <button className="button" type="submit">{c.send}</button>
          <p className="result" role="status" data-result />
        </form>
      </div>
      </div>
    </main>
  );
}
