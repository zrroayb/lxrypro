import { getResidences } from "@/lib/content";
import type { Locale } from "@/lib/i18n";

/**
 * The places the collection sits in, running across the page. The engine loops it and
 * lets scroll speed and direction push it along; without motion it is a still line.
 */
export default function Marquee({ locale }: { locale: Locale }) {
  const areas = Array.from(new Set(getResidences(locale).map((r) => r.area)));
  const group = (key: number) => (
    <div className="marquee-group" key={key}>
      {areas.map((a) => (
        <span key={a} className="marquee-item">
          {a}
          <i className="marquee-sep" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee bg-navy text-paper" data-marquee aria-hidden="true">
      <div className="marquee-track" data-marquee-track>
        {[0, 1].map(group)}
      </div>
    </div>
  );
}
