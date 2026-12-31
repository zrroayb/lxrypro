import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import type { Locale } from "@/site.config";

const HOURS = ["gunduz", "aksam", "gece"];

/** The first screen: a short drone film (lib/motion/film.ts). A family walks up to the house and goes in, the camera rises until the bay is in view.
 *  Without motion the last view is simply there, as a picture of the chosen time of day. */
export default function Rise({ locale }: { locale: Locale }) {
  const r = t(locale).home.rise, tall = "(max-aspect-ratio: 9/10)", src = (name: string) => `/acilis/${name}`;
  return (
    <section className="rise" data-dark data-rise>
      <div className="rise-view" aria-hidden="true">
        {HOURS.map((h) => (
          <picture key={h} className={`rise-${h}`}><source media={tall} srcSet={src(`${h}-small.webp`)} /><img src={src(`${h}.webp`)} alt="" loading="lazy" fetchPriority="high" /></picture>
        ))}
        <picture className="rise-ilk"><source media={tall} srcSet={src("ilk-small.webp")} /><img src={src("ilk.webp")} alt="" loading="lazy" fetchPriority="high" /></picture>
        <video muted playsInline preload="none" tabIndex={-1} data-wide={src("film.mp4")} data-tall={src("film-small.mp4")} />
      </div>
      <div className="rise-lead">
        <h1>{r.title}</h1>
        <p>{r.text}</p>
        <p className="rise-act"><a className="pill" href={`${href(locale, { page: "contact" })}#yazin`}>{r.ask}</a></p>
      </div>
    </section>
  );
}
