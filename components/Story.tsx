import { t } from "@/lib/content";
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
  const d = t(locale), total = site.story.reduce((s, x) => s + x.length, 0);
  return (
    <section className="story" data-story={JSON.stringify(site.story.map((s) => s.scene))} data-stills={JSON.stringify(site.story.map((s) => scenePlan[s.scene].still))} style={{ "--story": total } as React.CSSProperties}>
      <div className="story-view">
        <Still name="start" alt="" eager className="poster" />
        <div className="stage" data-stage aria-hidden="true" />
        {site.story.map(({ scene, length }, i) => {
          const text = d.story[scene], plan = scenePlan[scene];
          return (
            <article key={scene} className="chapter" data-scene={scene} data-length={length}>
              <Still name={scene} alt={text.alt} className="still" />
              {i === 0 && (
                <div className="title" data-title>
                  <h1>{site.name}</h1>
                  <p>{d.tagline}</p>
                  <p className="hint" data-hint aria-hidden="true">{d.scrollHint}</p>
                </div>
              )}
              {text.beats.map((b, k) => (
                <div key={b.title} className="beat" data-beat={plan.beats[k].join(",")}>
                  <h2>{b.title}</h2>
                  <p>{b.text}</p>
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </section>
  );
}
