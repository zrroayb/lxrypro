import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";

/** The visitor dresses the house: a wall and a timber, by day or by night (lib/motion/facade.ts). Pictures: public/koleksiyon/cephe. */
export default function Facade({ locale }: { locale: Locale }) {
  const f = t(locale).home.facade, { walls, timbers } = site.home.facade;
  const groups = [["wall", f.wallTitle, walls, f.walls], ["timber", f.timberTitle, timbers, f.timbers]] as const;
  return (
    <section className="facade" data-facade>
      <div className="facade-text"><h2>{f.title}</h2><p>{f.text}</p></div>
      <div className="facade-view" data-view>
        {(["day", "night"] as const).map((m) => <img key={m} className={`by-${m}`} src={`/koleksiyon/cephe/${walls[0]}-${timbers[0]}${m === "night" ? "-ay" : ""}.webp`} alt={f.alt} width={1219} height={510} loading="lazy" decoding="async" />)}
      </div>
      <form className="facade-pick">
        {groups.map(([key, title, ids, names], g) => (
          <fieldset key={key}>
            <legend>{title}</legend>
            {ids.map((id, i) => (
              <label key={id}><input type="radio" name={key} value={id} defaultChecked={!i} /><i style={{ backgroundImage: `url(/koleksiyon/cephe/ornek-${id}.webp)`, "--n": g * walls.length + i } as React.CSSProperties} /><span>{names[i]}</span></label>
            ))}
          </fieldset>
        ))}
      </form>
    </section>
  );
}
