import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";

/** What the firm builds: a list to read, with a picture beside it that goes along (works in lib/motion/engine.ts). On phones every line has its own picture. */
export function Works({ locale }: { locale: Locale }) {
  const w = t(locale).home.works;
  return (
    <section className="works" data-works>
      <h2>{w.title}</h2>
      <ul>
        {w.list.map((x, i) => (
          <li key={x.name} data-work className={i ? undefined : "is-now"}>
            <figure><Shot src={site.home.works[i]} alt="" modes /></figure>
            <div><h3>{x.name}</h3><p>{x.text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** How the firm works: four promises beside the building site. */
export function Word({ locale }: { locale: Locale }) {
  const w = t(locale).home.word;
  return (
    <section className="word">
      <figure><Shot src="/insaat/iskele.webp" alt={w.alt} modes /></figure>
      <div>
        <h2>{w.title}</h2>
        <dl>{w.list.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl>
      </div>
    </section>
  );
}
