import { nightOf, smallOf } from "@/lib/content";
import { site } from "@/site.config";

type Props = { src: string; alt: string; className?: string; eager?: boolean; hero?: boolean };
/** A project picture (4:3): a smaller file on phones, the large one elsewhere. The night has its own picture; only the one in use is loaded. */
export default function Picture({ src, alt, className, eager, hero }: Props) {
  return (["day", "night"] as const).map((mode) => {
    const file = mode === "day" ? src : nightOf(src), now = mode === site.firstMode;
    return (
      <picture key={mode} className={`fit by-${mode}`}>
        <source media="(max-width: 767px)" srcSet={smallOf(file)} width={1200} height={900} />
        <img className={className} src={file} alt={alt} width={1600} height={1200} loading={now && (eager || hero) ? "eager" : "lazy"} fetchPriority={now && hero ? "high" : undefined} decoding={hero ? "sync" : "async"} />
      </picture>
    );
  });
}
