import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";

/** How the firm works, told by a house that goes up step by step (lib/motion/build.ts). Without motion: a picture of its floors and the steps. */
export default function Build({ locale }: { locale: Locale }) {
  const b = t(locale).home.build;
  return (
    <section className="build" data-build={JSON.stringify(site.home.build)}>
      <div className="build-text">
        <h2>{b.title}</h2>
        <ol>{b.steps.map((s) => <li key={s.title}><button type="button" data-step><b>{s.title}</b><span>{s.text}</span></button></li>)}</ol>
      </div>
      <div className="build-view">
        <img className="by-day" src="/koleksiyon/kat.webp" alt="" width={1200} height={945} loading="lazy" decoding="async" />
        <img className="by-night" src="/koleksiyon/kat-ay.webp" alt="" width={1200} height={945} loading="lazy" decoding="async" />
        <canvas aria-hidden="true" />
      </div>
    </section>
  );
}
