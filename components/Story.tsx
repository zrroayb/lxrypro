import { pictureOf, projects, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { scenePlan } from "@/lib/story";
import { site, type Locale } from "@/site.config";

/** One picture per scene for visitors without the 3D; the first one also covers the wait for it. */
function Still({ name, alt, eager, className }: { name: string; alt: string; eager?: boolean; className: string }) {
  return (
    <picture className={className}>
      <source media="(max-width: 767px)" srcSet={`/stills/${name}-mobile.webp`} width={780} height={1688} />
      <img src={`/stills/${name}-desktop.webp`} alt={alt} width={1600} height={1000} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" />
    </picture>
  );
}

export default function Story({ locale }: { locale: Locale }) {
  const d = t(locale), work = projects(locale), total = site.story.reduce((s, x) => s + x.length, 0);
  return (
    <section className="story" data-story={JSON.stringify(site.story.map((s) => s.scene))} data-stills={JSON.stringify(site.story.map((s) => scenePlan[s.scene].still))} data-pictures={JSON.stringify(work.slice(0, 3).map((p) => pictureOf(p.slug)))} style={{ "--story": total } as React.CSSProperties}>
      <div className="story-view">
        <Still name="start" alt="" eager className="poster" />
        <div className="stage" data-stage aria-hidden="true" />
        {site.story.map(({ scene, length }, i) => {
          const text = d.story[scene], plan = scenePlan[scene];
          const beats = plan.projects ? work.slice(0, 3).map((p) => ({ title: p.name, text: p.text, kind: p.kind, picture: pictureOf(p.slug), link: href(locale, { page: "projects", slug: p.slug }) })) : text.beats.map((b) => ({ ...b, kind: "", picture: "", link: "" }));
          return (
            <article key={scene} className={plan.projects ? "chapter chapter-projects" : "chapter"} data-scene={scene} data-length={length}>
              <Still name={scene} alt={text.alt} className="still" />
              {i === 0 && (
                <div className="title" data-title>
                  <h1>{site.name}</h1>
                  <p>{d.tagline}</p>
                  <p className="hint" data-hint aria-hidden="true">{d.scrollHint}</p>
                </div>
              )}
              {beats.map((b, k) => (
                <div key={b.title} className="beat" data-beat={plan.beats[k].join(",")}>
                  {b.picture && <img className="beat-picture" src={b.picture} alt={b.title} width={1600} height={1200} loading="lazy" decoding="async" />}
                  <h2>{b.title}</h2>
                  {b.kind && <p className="kind">{b.kind}</p>}
                  <p>{b.text}</p>
                  {b.link && <p><a className="more" href={b.link} data-grow data-pane={k}>{d.more}</a></p>}
                  {plan.contact && (
                    <p className="contact">
                      {site.contact.email}
                      <br />
                      {site.contact.phone}
                      <small>{d.sampleContact}</small>
                    </p>
                  )}
                  {plan.contact && <p><a className="button" href={href(locale, { page: "contact" })}>{d.contactCta}</a></p>}
                </div>
              ))}
            </article>
          );
        })}
        {/* lies over the framed picture in the 3D, see lib/motion/engine.ts */}
        <a className="pane" data-pane-link tabIndex={-1} aria-hidden="true" href={href(locale, { page: "projects" })} />
      </div>
    </section>
  );
}
