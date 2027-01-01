import { t } from "@/lib/content";
import { href, type Place } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Shot from "./Shot";

/** What the firm builds, to be understood at a glance: four pictures that fill the screen, each with its name. */
export default function Works({ locale }: { locale: Locale }) {
  const w = t(locale).home.works;
  return (
    <section className="works" aria-label={w.title}>
      {w.list.map((name, i) => {
        const { src, house } = site.home.works[i], to: Place = house ? { page: "projects", slug: house } : { page: "contact" };
        return <a key={name} href={href(locale, to)}><Shot src={src} alt={`${name}, Bodrum`} modes /><h2>{name}</h2></a>;
      })}
    </section>
  );
}
