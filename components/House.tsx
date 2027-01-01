import { growOf, pictureOf, storeysOf, t, type Model } from "@/lib/content";
import { href } from "@/lib/paths";
import type { Locale } from "@/site.config";
import Picture from "./Picture";

/** One of our houses in a row or a list: photograph or model, status, size, and a way to ask about it. */
export default function House({ m, locale, ask }: { m: Model; locale: Locale; ask?: boolean }) {
  const d = t(locale), nf = new Intl.NumberFormat(locale);
  return (
    <article className="house" data-status={m.status}>
      <a data-grow={m.project && growOf(m.page)} href={href(locale, { page: "projects", slug: m.page })}>
        <figure data-cursor="go" className={m.project ? undefined : "house-model"}>
          {m.project ? <Picture src={pictureOf(m.page)} alt={`${m.name}, ${m.kind}, Bodrum`} /> : ["", "-ay"].map((x) => <img key={x} className={x ? "by-night" : "by-day"} src={`/koleksiyon/${m.slug}${x}.webp`} alt={`${m.name}, ${d.home.show.of}`} width={1000} height={700} loading="lazy" decoding="async" />)}
          <span className="house-status">{d.status[m.status]}</span>
        </figure>
        <h3>{m.name}</h3>
        <p>{m.kind}</p>
        <p>{nf.format(m.area)} m² · {storeysOf(locale, m.storeys)}</p>
      </a>
      {ask && m.status !== "done" && <a className="line-button" href={`${href(locale, { page: "contact" })}?ev=${m.page}#yazin`} aria-label={`${m.name}: ${d.ask.about}`}>{d.ask.about}</a>}
    </article>
  );
}
