import { smallOf } from "@/lib/content";

type Props = { src: string; alt: string; className?: string; eager?: boolean; hero?: boolean };
/** A project picture (4:3): a smaller file on phones, the large one elsewhere. */
export default function Picture({ src, alt, className, eager, hero }: Props) {
  return (
    <picture className="fit">
      <source media="(max-width: 767px)" srcSet={smallOf(src)} width={1200} height={900} />
      <img className={className} src={src} alt={alt} width={1600} height={1200} loading={eager || hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : undefined} decoding={hero ? "sync" : "async"} />
    </picture>
  );
}
