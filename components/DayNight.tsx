import { nightOf, smallOf } from "@/lib/content";

type Props = { src: string; name: string; words: { title: string; day: string; night: string; label: string } };
/** The same view by day and by night; the visitor moves the line between them (lib/motion/daynight.ts). Both pictures must be taken from the same spot. */
export default function DayNight({ src, name, words }: Props) {
  return (
    <section className="dn" data-day-night>
      <h2>{words.title}</h2>
      <div className="dn-view">
        {[[src, words.day], [nightOf(src), words.night]].map(([file, word]) => (
          <picture key={file}>
            <source media="(max-width: 767px)" srcSet={smallOf(file)} />
            <img src={file} alt={`${name}, ${word}`} width={1600} height={1200} loading="lazy" decoding="async" />
          </picture>
        ))}
        <i aria-hidden="true" />
        <input type="range" min={0} max={100} step={0.1} defaultValue={50} aria-label={words.label} hidden />
      </div>
      <p className="dn-words" aria-hidden="true"><span>{words.day}</span><span>{words.night}</span></p>
    </section>
  );
}
