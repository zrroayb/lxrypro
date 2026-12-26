import { levelOf } from "@/lib/three/building";
import { models } from "@/lib/three/projects";

/** The street elevation as a line drawing, from the same data the 3D is built from. */
export default function Elevation({ slug, label }: { slug: string; label: string }) {
  const blocks = [...models[slug].blocks].sort((a, b) => a.b.storeys[0].z1 - b.b.storeys[0].z1);
  const all = blocks.flatMap((k) => k.b.storeys), x0 = Math.min(...all.map((s) => s.x0)) - 3, x1 = Math.max(...all.map((s) => s.x1)) + 3;
  const top = Math.max(...blocks.map((k) => levelOf(k.b, k.b.storeys.length))) + 1;
  const n = (v: number) => +v.toFixed(2);
  return (
    <svg className="elevation" viewBox={`${x0} ${-top} ${x1 - x0} ${top + 1}`} role="img" aria-label={label}>
      <line x1={x0} x2={x1} y1={0} y2={0} />
      {blocks.map(({ b, f }, bi) => (
        <g key={bi}>
          <rect x={b.storeys[0].x0} y={-b.base} width={b.storeys[0].x1 - b.storeys[0].x0} height={b.base} />
          {b.storeys.map((s, i) => {
            const pattern = f.front[i % f.front.length], w = (s.x1 - s.x0) / pattern.length, y = levelOf(b, i), h = s.height - b.slab;
            return (
              <g key={i}>
                <rect x={n(s.x0)} y={n(-y - s.height)} width={n(s.x1 - s.x0)} height={n(s.height)} />
                <line x1={n(s.x0)} x2={n(s.x1)} y1={n(-y - h)} y2={n(-y - h)} />
                {[...pattern].map((c, q) => {
                  const x = s.x0 + q * w;
                  if (c === "N") return <rect key={q} x={n(x + 0.28)} y={n(-y - h + 0.3)} width={n(w - 0.56)} height={n(h - 1.05)} />;
                  if (c === "W") return <path key={q} d={Array.from({ length: 7 }, (_, k) => `M${n(x + (k * w) / 7)} ${n(-y)}v${n(-h)}`).join("")} />;
                  if (c === "F") return <path key={q} className="bold" d={`M${n(x)} ${n(-y)}v${n(-h)}M${n(x + w / 2)} ${n(-y)}v${n(-h)}`} />;
                  if (c === "P") return null;
                  return (
                    <g key={q}>
                      <rect x={n(x)} y={n(-y - h)} width={n(w)} height={n(h)} />
                      {c === "B" && <path className="bold" d={`M${n(x)} ${n(-y - 1.05)}h${n(w)}M${n(x)} ${n(-y)}h${n(w)}${Array.from({ length: 8 }, (_, k) => `M${n(x + ((k + 0.5) * w) / 8)} ${n(-y)}v-1.05`).join("")}`} />}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}
