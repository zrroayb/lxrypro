import { smallOf, t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";

/** What the name means: the arches of the logo stand as a wall, the page walks through the widest one to the view (lib/motion/gate.ts). Without motion: the view with both texts. */
export default function Gate({ locale }: { locale: Locale }) {
  const g = t(locale).home.gate, { frames, view } = site.home.gate;
  return (
    <section className="gate" data-dark="plain" data-gate={JSON.stringify({ frames })}>
      <div className="gate-view" data-gate-view>
        <div className="gate-sight" data-sight>
          {(["day", "evening", "night"] as const).map((k) => (
            <picture key={k} className={`at-${k}`}><source media="(max-width: 767px)" srcSet={smallOf(view[k])} /><img src={view[k]} alt="" loading="lazy" decoding="async" /></picture>
          ))}
        </div>
        <canvas aria-hidden="true" />
        <div className="gate-title"><h2>{g.title}</h2><p>{g.text}</p></div>
        <div className="gate-text"><h2>{g.endTitle}</h2><p>{g.endText}</p><a className="pill" href={href(locale, { page: "about" })}>{g.more}</a></div>
      </div>
    </section>
  );
}
