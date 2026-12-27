import { site } from "@/site.config";

const PIER = 6, HEIGHT = 62, TOP = 7;
const arch = (x: number, w: number) => `M${x} ${HEIGHT}V${TOP + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${TOP + w / 2}V${HEIGHT}Z`;
/** The arches of the logo as shares of its width: the first screen of the home page is built from them. */
export const arches = (() => {
  let x = PIER;
  const list = site.logo.arches.map((w) => { const a = { x, w }; x += w + PIER; return a; });
  return { list, width: x };
})();

/** The mark: a lintel over arches that open wider and wider; the last one is the door, in the accent colour. */
export default function Mark({ plain, className }: { /** one colour, for use on the accent colour */ plain?: boolean; className?: string }) {
  const { list, width } = arches, door = list[list.length - 1];
  return (
    <svg className={className} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={`M0 0H${width}V${HEIGHT}H0Z${list.map((a) => arch(a.x, a.w)).join("")}`} />
      {!plain && <path fill="var(--accent)" d={arch(door.x, door.w)} />}
    </svg>
  );
}

/** Mark and name side by side. */
export const Logo = () => <span className="logo"><Mark />{site.logo.word}</span>;
