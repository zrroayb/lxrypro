import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";
import { Logo } from "./Mark";
import Shot from "./Shot";

/** The brand guide. Colours come from site.config.ts, so it always shows the ones in use. */
export default function BrandPage({ locale }: { locale: Locale }) {
  const d = t(locale), b = d.brandPage;
  const shots = ["masa", "anahtar", "numune", "pano"].map((n, i) => [n, b.shade.alts[i]]);
  return (
    <main id="icerik" className="guide">
      <div className="intro"><h1>{b.title}</h1><p>{b.lead}</p></div>
      <div className="logos"><div><Logo /></div><div><Logo /></div></div>
      <section className="sec wrap rule"><h2>{b.logo.title}</h2><div>{b.logo.text.map((x) => <p key={x}>{x}</p>)}</div></section>
      <section className="sec wrap rule">
        <h2>{b.color.title}</h2>
        <div className="tones">{([["accent", site.colors.noon.accent, site.colors.noon.onAccent], ["ink", site.colors.noon.paper, site.colors.noon.ink], ["paper", site.colors.night.paper, site.colors.night.ink]] as const).map(([c, bg, on]) => <div key={c} style={{ background: bg, color: on }}><b>{b.color.names[c]}</b>{bg.toUpperCase()}</div>)}</div>
      </section>
      <section className="sec wrap rule"><h2>{b.type.title}</h2><div><div className="letters" aria-hidden="true">{b.type.sample}</div><p>{b.type.text}</p></div></section>
      <section className="sec wrap rule">
        <h2>{b.voice.title}</h2>
        <table>
          <thead><tr><th scope="col">{b.voice.do}</th><th scope="col">{b.voice.dont}</th></tr></thead>
          <tbody>{b.voice.lines.map(([yes, no]) => <tr key={yes}><td>{yes}</td><td>{no}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="sec">
        <div className="wrap rule"><h2>{b.shade.title}</h2><p>{b.shade.text}</p></div>
        <div className="shots">{shots.map(([n, alt]) => <div key={n}><Shot src={`/brand/${n}.webp`} alt={alt} /></div>)}</div>
      </section>
    </main>
  );
}
