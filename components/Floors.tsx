import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";

/** One house opens floor by floor while the page scrolls (lib/motion/floors.ts). Without motion: one picture of the open house and its text. */
export default function Floors({ locale }: { locale: Locale }) {
  const h = t(locale).home;
  return (
    <section className="floors" data-dark data-floors={JSON.stringify(site.home.floors)}>
      <div className="floors-view">
        <img src="/koleksiyon/kat.webp" alt="" width={1200} height={1040} loading="lazy" decoding="async" />
        <canvas aria-hidden="true" />
        <div className="floors-text">
          <h2>{h.floorsTitle}</h2>
          <dl>{h.floors.map(([name, text]) => <div key={name} data-floor><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}
