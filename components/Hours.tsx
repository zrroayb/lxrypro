import { hours } from "@/lib/hours";
import { site } from "@/site.config";

const icons = {
  morning: "M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 9.5V5M9.5 7 12 4.5 14.5 7M4.5 11.5l1.8 1.6M19.5 11.5l-1.8 1.6",
  noon: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.800v1.700M12 19.5v1.700M2.8 12h1.700M19.5 12h1.700M5.5 5.5l1.2 1.200M17.3 17.300l1.2 1.200M18.5 5.5l-1.2 1.200M6.7 17.300l-1.2 1.2",
  evening: "M3 16.5h18M6.5 16.5a5.5 5.5 0 0 1 11 0M8 20h8",
  night: "M19.5 14.300A8 8 0 0 1 9.7 4.5a8 8 0 1 0 9.8 9.800Z",
};
type Words = { title: string; now: string } & Record<(typeof hours)[number], string>;

/** Morning, noon, evening, night: the site goes with the visitor's clock, and here it can be set by hand (hourSwitch in lib/motion/engine.ts). A dot marks what the clock says; choosing that one follows the clock again. */
export default function Hours({ words }: { words: Words }) {
  return (
    <fieldset className="hours" data-hours data-now-word={words.now}>
      <legend className="sr">{words.title}</legend>
      <span className="hours-word" aria-hidden="true">{hours.map((h) => <b key={h} data-for={h}>{words[h]}</b>)}</span>
      <div className="hours-slot">
        <i aria-hidden="true" />
        <div>
          {hours.map((h) => (
            <label key={h} title={words[h]} data-for={h}>
              <input type="radio" name="hour" value={h} defaultChecked={h === site.firstHour} aria-label={words[h]} />
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[h]} /></svg>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
