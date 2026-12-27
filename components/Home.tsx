import type { CSSProperties } from "react";
import { t } from "@/lib/content";
import { href } from "@/lib/paths";
import { site, type Locale } from "@/site.config";
import Mark, { arches } from "./Mark";
import Shot from "./Shot";

const share = (n: number) => `${(n / arches.width) * 100}%`;
const place = (i: number) => ({ left: share(arches.list[i].x), width: share(arches.list[i].w) }) as CSSProperties;

/** The first screen is the logo itself. The widest arch opens until its film fills the screen (lib/motion/opening.ts). */
function Opening({ locale }: { locale: Locale }) {
  const d = t(locale), h = site.home, door = arches.list[arches.list.length - 1];
  return (
    <section className="open" data-opening={JSON.stringify({ frames: h.frames, x: door.x / arches.width, w: door.w / arches.width })}>
      <div className="open-view" data-view>
        <h1>{d.tagline}</h1>
        <div className="lintel">{h.arches.map((n, i) => <div key={n} style={place(i)}><Shot src={`/home/${n}-arch.webp`} alt="" eager /></div>)}</div>
        <div className="door" style={place(arches.list.length - 1)} data-door>
          <div data-move>
            <picture>
              <source media="(max-width: 767px)" srcSet="/opening/t000.webp" />
              <img src="/opening/d000.webp" alt={d.home.openingAlt} fetchPriority="high" />
            </picture>
            <canvas aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home({ locale }: { locale: Locale }) {
  const d = t(locale), h = d.home, set = site.home;
  return (
    <main id="icerik" className="home">
      <Opening locale={locale} />

      <section className="sec wrap"><p className="say">{h.story[0]}<b>{h.story[1]}</b>{h.story[2]}</p></section>

      <section className="sec wrap">
        <h2>{h.workTitle}</h2>
        <div className="work">
          {set.work.map((w, i) => (
            <a key={w.project} href={href(locale, { page: "projects", slug: w.project })} data-bow>
              <div className="bow">
                <Shot src={`/home/${w.picture}.webp`} alt="" />
                <i><Shot src={`/home/${w.second}.webp`} alt="" /></i>
              </div>
              <h3>{h.work[i].title}</h3>
              <p>{h.work[i].text}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="sec wrap promises">
        <h2>{h.promisesTitle}</h2>
        <ul>{h.promises.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
      </section>

      <section className="sec">
        <div className="wrap two"><h2>{h.kitTitle}</h2><p>{h.kitText}</p></div>
        <div className="kit">
          {set.kit.map((n, i) => <figure key={n}><div><Shot src={`/brand/${n}.webp`} alt={h.kit[i].alt} /></div><figcaption>{h.kit[i].title}</figcaption></figure>)}
        </div>
      </section>

      <section className="sec sample">
        <div className="sample-picture"><Shot src="/brand/numune.webp" alt={h.sampleAlt} /></div>
        <div><h2>{h.sampleTitle}</h2><p>{h.sampleText}</p></div>
      </section>

      <section className="sec">
        <div className="wrap two"><h2>{h.materialsTitle}</h2><p>{h.materialsText}</p></div>
        <div className="mats" data-slices>
          {set.materials.map((n, i) => (
            <button key={n} type="button" aria-expanded={!i}>
              <Shot src={`/home/${n}.webp`} alt="" />
              <span><b>{h.materials[i].title}</b><small>{h.materials[i].text}</small></span>
            </button>
          ))}
        </div>
      </section>

      <section className="sec wrap">
        <h2>{h.roadTitle}</h2>
        <ol className="road">{h.road.map((r, i) => <li key={r.title} style={{ "--w": `${36 + i * 13}px` } as CSSProperties}><i /><h3>{r.title}</h3><p>{r.text}</p></li>)}</ol>
      </section>

      <section className="sec end">
        <div>
          <h2>{h.endTitle}</h2>
          <p>{h.endText}</p>
          <p><b>{site.contact.email}<br />{site.contact.phone}</b><small>{d.sampleContact}</small></p>
          <p><a className="button" href={href(locale, { page: "contact" })}>{d.contactCta}</a></p>
        </div>
        <Mark />
      </section>
    </main>
  );
}
