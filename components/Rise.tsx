import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import type { Locale } from "@/site.config";
import Shot from "./Shot";

/** The first screen: bare ground, and in one short move the house stands on it (lib/motion/rise.ts). Without motion it is simply there. */
export default function Rise({ locale }: { locale: Locale }) {
  const r = t(locale).home.rise;
  return (
    <section className="rise" data-dark="hour" data-rise>
      <div className="rise-view">
        {["son", "kaba", "ilk"].map((name) => <div key={name} className={`rise-${name}`} data-layer={name}><Shot src={`/insaat/${name}.webp`} alt="" first modes /></div>)}
        <canvas aria-hidden="true" />
      </div>
      <div className="rise-lead">
        <h1>{r.title}</h1>
        <p>{r.text}</p>
        <p className="rise-act"><a className="pill" href={`${href(locale, { page: "contact" })}#yazin`}>{r.ask}</a></p>
      </div>
    </section>
  );
}
