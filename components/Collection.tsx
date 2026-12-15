import Link from "next/link";
import { getResidences, type Residence } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";
import { formatFact } from "@/lib/format";

/** A one-line window onto a column of values; the engine rolls it to the active residence. */
function Roll({ values, className = "" }: { values: string[]; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      <span className="roll-track" data-roll>
        {values.map((v, i) => (
          <span key={i} className="roll-item">
            {v || " "}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Words in their own masks, so a name can leave upwards and the next one rise in. */
function MaskedWords({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span className="mw">
            <span data-word-in>{w}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

const value = (r: Residence, k: number, locale: Locale) => {
  const v = r.slots[k]?.value;
  return v ? formatFact(v, locale) : "—";
};

/**
 * The collection as one pinned scene: the residences replace each other full screen
 * (each zooms away while the next opens from the centre), with a numbered index on the left,
 * the name bottom-left and a glass card whose figures roll from one residence to the next.
 *
 * The list at the top is the same content as plain links: it is what screen readers,
 * keyboards, reduced motion and no-JS visitors get. The stage is decoration on top of it.
 */
export default function Collection({ locale }: { locale: Locale }) {
  const d = t(locale);
  const list = getResidences(locale);
  const total = String(list.length).padStart(2, "0");
  const labels = list[0].slots.map((s) => s.label);

  return (
    <section id="collection" data-scene className="scene bg-navy text-paper" aria-labelledby="collection-title">
      <div className="scene-list mx-auto max-w-[1600px] px-6 py-28 md:px-12 md:py-40">
        <div className="grid gap-10 md:grid-cols-12">
          <h2 id="collection-title" className="label text-paper/60 md:col-span-3">
            {d.collection}
          </h2>
          <ol className="border-t border-paper/15 md:col-span-9">
            {list.map((r) => (
              <li key={r.slug} className="border-b border-paper/15">
                <Link href={`/${locale}/${r.slug}/`} className="group grid grid-cols-12 items-baseline gap-x-4 gap-y-2 py-6 md:py-8">
                  <span className="label col-span-12 text-paper/60 md:col-span-1">No. {r.number}</span>
                  <span className="display col-span-12 text-2xl transition-colors duration-500 group-hover:text-accent-on-navy md:col-span-6 md:text-3xl">
                    {r.name}
                  </span>
                  <span className="label col-span-6 text-paper/60 md:col-span-2">{r.area}</span>
                  <span className="col-span-6 text-right text-lg md:col-span-3">{r.price}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="scene-stage" data-scene-stage aria-hidden="true">
        <div className="scene-media">
          {list.map((r, i) => (
            <div key={r.slug} className="scene-frame" data-frame style={{ zIndex: i + 1 }}>
              <div className="scene-frame-inner" data-frame-inner>
                <picture>
                  {r.film && <source media="(min-width: 768px)" srcSet={r.film.poster} />}
                  <img src={r.cover} alt="" loading={i < 2 ? "eager" : "lazy"} decoding="async" />
                </picture>
                {r.film && <video data-film={r.film.src} muted loop playsInline preload="none" />}
              </div>
              <i className="scene-dim" data-frame-dim />
            </div>
          ))}
          <div className="scene-shade" />
        </div>

        <div className="scene-ui" data-scene-ui>
          <div className="scene-top">
            <p className="label text-paper/75">BIEL Invest · {d.collection}</p>
            <p className="label scene-counter text-paper/75">
              <Roll values={list.map((r) => r.number)} /> <span className="text-paper/40">/ {total}</span>
            </p>
          </div>
          <div className="scene-ticks" aria-hidden="true">
            {list.map((r) => (
              <i key={r.slug}>
                <i data-tick />
              </i>
            ))}
          </div>
          <p className="label scene-note" data-film-note>
            {d.filmNote}
          </p>

          <nav className="scene-index">
            <i className="scene-index-track">
              <i data-scene-progress />
            </i>
            {list.map((r, i) => (
              <button key={r.slug} type="button" tabIndex={-1} className="scene-index-item" data-goto={i}>
                <span className="label">{r.number}</span>
                <span className="scene-index-name">{r.name}</span>
              </button>
            ))}
          </nav>

          <div className="scene-bottom">
            <div className="scene-title">
              <p className="label text-paper/75">
                <Roll values={list.map((r) => `No. ${r.number} · ${r.area} · ${r.type}`)} />
              </p>
              <div className="scene-names">
                {list.map((r) => (
                  <p key={r.slug} className="display scene-name" data-name>
                    <MaskedWords text={r.name} />
                  </p>
                ))}
              </div>
            </div>

            <div className="scene-card" data-card>
              <p className="label scene-card-kicker">
                <Roll values={list.map((r) => (r.visualization ? d.visualization : r.status))} />
              </p>
              <dl className="scene-facts">
                {labels.map((label, k) => (
                  <div key={label}>
                    <dt className="label text-paper/55">{label}</dt>
                    <dd>
                      <Roll values={list.map((r) => value(r, k, locale))} />
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="scene-price">
                <p className="label text-paper/55">{d.price}</p>
                <p>
                  <Roll values={list.map((r) => r.price)} />
                </p>
              </div>
              <div className="scene-links">
                {list.map((r, i) => (
                  <Link key={r.slug} href={`/${locale}/${r.slug}/`} tabIndex={-1} className="scene-link label" data-link data-i={i}>
                    <span className="link-underline pb-1">{d.discover}</span> <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
