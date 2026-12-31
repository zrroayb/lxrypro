import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";

/** The first screen: bare ground, the measures of a house drawn in the air, and while the page scrolls the house is built on that spot (lib/motion/rise.ts). Without motion: the finished house and the stages as text. */
export default function Rise({ locale }: { locale: Locale }) {
  const r = t(locale).home.rise;
  return (
    <section className="rise" data-dark="hour" data-rise={JSON.stringify({ ...site.home.rise, sizes: r.sizes, lang: locale })}>
      <div className="rise-view" data-rise-view>
        <div className="rise-still"><Shot src="/insaat/son.webp" alt="" first modes /></div>
        <div className="rise-first"><Shot src="/insaat/ilk.webp" alt="" first modes /></div>
        <canvas aria-hidden="true" />
        <div className="rise-lines" data-lines aria-hidden="true" />
        <div className="rise-lead" data-stage>
          <h1>{r.title}</h1>
          <p>{r.text}</p>
          <p className="rise-act"><a className="pill" href={`${href(locale, { page: "contact" })}#yazin`}>{r.ask}</a></p>
        </div>
        <ol className="rise-stages">
          {r.stages.map((s, i) => (
            <li key={s.name} data-stage>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {i === r.stages.length - 1 && <p className="rise-act"><a className="pill" href="#evler">{r.result}</a></p>}
            </li>
          ))}
        </ol>
        <div className="rise-bar" role="group" aria-label={r.title}>
          {[r.first, ...r.stages.map((s) => s.name)].map((name) => <button key={name} type="button" data-jump><i aria-hidden="true"><b /></i><span>{name}</span></button>)}
        </div>
        <p className="rise-down" aria-hidden="true"><i className="slot" data-kind="down" /><span>{r.scroll}</span></p>
      </div>
    </section>
  );
}
