import plans from "@/content/plans.json";
import { t, type Model } from "@/lib/content";
import type { Locale } from "@/site.config";

type Floor = { box: number[]; base: string; rooms: { name: string; path: string; at: number[]; area: number }[]; wall: string; glass: string; door: string; stair: string; things: string; water: string; beams: string; ground: string; earth: string; trees: string };

/** Floor plans, cut from the house models by scripts/marka/plan.py. Numbers in the drawing belong to the list beside it; pointing at one marks the other (lib/motion/engine.ts, data-plan). */
export default function Plan({ m, locale }: { m: Model; locale: Locale }) {
  const d = t(locale).plan, floors = (plans as unknown as Record<string, Floor[]>)[m.slug], names = d.rooms as Record<string, string>;
  if (!floors) return null;
  return (
    <section className="plans">
      <div className="plans-head"><h2>{d.title}</h2><p className="muted">{m.slug === "yamac" ? d.each : d.lead}</p></div>
      {floors.map((f, k) => (
        <div className="plan" key={k} data-plan>
          <svg viewBox={f.box.join(" ")} style={{ "--w": f.box[2] / floors[0].box[2] } as React.CSSProperties} role="img" aria-label={`${m.name}, ${d.floors[k]}: ${f.rooms.map((r) => names[r.name]).join(", ")}`}>
            <path className="p-ground" d={f.ground} /><path className="p-earth" d={f.earth} /><path className="p-base" d={f.base} />
            {f.rooms.map((r, i) => <path key={i} className={`p-room p-${r.name}`} data-room={i} d={r.path} />)}
            <path className="p-water" d={f.water} />
            <path className="p-fine" d={f.trees + f.beams + f.things + f.stair + f.door} /><path className="p-glass" d={f.glass} /><path className="p-wall" d={f.wall} />
            {f.rooms.map((r, i) => <text key={i} x={r.at[0]} y={r.at[1]} dy=".34em" data-room={i} aria-hidden="true">{i + 1}</text>)}
          </svg>
          <div className="plan-list">
            {floors.length > 1 && <h3>{d.floors[k]}</h3>}
            <ol>{f.rooms.map((r, i) => <li key={i} data-room={i}><span>{names[r.name]}</span><span>{r.area} m²</span></li>)}</ol>
          </div>
        </div>
      ))}
    </section>
  );
}
