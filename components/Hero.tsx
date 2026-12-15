import Link from "next/link";
import Header from "./Header";
import { heroLayers, openingResidence } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";

/** Portrait screens get the portrait cut of the photo; the title position follows (see globals.css). */
const PORTRAIT = "(max-aspect-ratio: 5/6)";

function Layer({ name, desktop, mobile }: { name: "back" | "front"; desktop: string; mobile: string }) {
  return (
    <div className="hero-layer" data-layer={name}>
      <div className="hero-drift">
        <picture>
          <source media={PORTRAIT} srcSet={mobile} />
          <img src={desktop} alt="" data-preload fetchPriority="high" decoding="async" />
        </picture>
      </div>
    </div>
  );
}

/**
 * Opening: sky, title and building as three layers, so the word sits behind the house.
 * Motion (intro, pointer depth, pinned scroll with mist and manifesto) lives in lib/motion/engine.ts.
 */
export default function Hero({ locale }: { locale: Locale }) {
  const d = t(locale);
  const word = d.heroWord.toLocaleUpperCase(locale);
  const pictured = openingResidence(locale);

  return (
    <section data-hero className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[#3f6fb5] text-paper">
      <div data-hero-nav className="relative z-40">
        <Header locale={locale} tone="light" />
      </div>

      <Layer name="back" desktop={heroLayers.desktop.back} mobile={heroLayers.mobile.back} />

      <div className="hero-title-layer" data-layer="title">
        <div className="hero-drift">
          <h1 className="hero-title" aria-label={d.collection}>
            <span className="hero-word" data-fit="0.88" aria-hidden="true">
              {Array.from(word).map((c, i) => (
                <span key={i} data-char className="inline-block">
                  {c === " " ? " " : c}
                </span>
              ))}
            </span>
          </h1>
        </div>
      </div>

      <Layer name="front" desktop={heroLayers.desktop.front} mobile={heroLayers.mobile.front} />

      <div className="hero-shade" />

      <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1600px] items-end justify-between gap-8 px-6 pb-8 md:px-12 md:pb-12">
        <div>
          <p className="label text-paper/75" data-hero-meta>
            BIEL Invest
          </p>
          <p className="italic-line mt-3 max-w-md text-xl text-paper/90 md:text-2xl" data-hero-meta>
            {d.openingLine}
          </p>
        </div>
        <span className="hero-cue label hidden text-paper/80 md:flex" data-hero-meta>
          {d.scroll}
          <span className="hero-cue-line" />
        </span>
        <Link href={`/${locale}/${pictured.slug}/`} className="group hidden text-right md:block" data-hero-meta>
          <span className="label block text-paper/60">{d.pictured}</span>
          <span className="label link-underline mt-2 inline-block pb-1 text-paper">
            No. {pictured.number} · {pictured.name} · {pictured.area}
          </span>
        </Link>
      </div>

      <div className="hero-mist" data-hero-mist />

      <div className="hero-manifesto" data-manifesto>
        <div className="mx-auto max-w-[1180px] px-6 md:px-12">
          <p className="label text-accent-on-navy">BIEL Invest · {d.collection}</p>
          <p className="display mt-8 text-[7.2vw] leading-[1.16] md:text-[3.3vw]">
            {d.manifesto.split(" ").map((w, i) => (
              <span key={i} data-word>
                {w}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
