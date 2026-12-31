import { nightOf, smallOf } from "@/lib/content";

/** A picture that fills its box; phones get the "-small" file. `first`: the opening screen, where every upright window gets it. With `modes` the night has its own picture, "<name>-gece" or the one in `night`. */
export default function Shot({ src, alt, eager, first, modes, night }: { src: string; alt: string; eager?: boolean; first?: boolean; modes?: boolean; night?: { src: string; alt: string } }) {
  return (modes ? (["day", "night"] as const) : ([undefined] as const)).map((mode) => {
    const file = mode === "night" ? night?.src ?? nightOf(src) : src;
    return (
      <picture key={file} className={mode ? `shot by-${mode}` : "shot"}>
        <source media={first ? "(max-aspect-ratio: 9/10)" : "(max-width: 767px)"} srcSet={smallOf(file)} />
        <img src={file} alt={(mode === "night" && night?.alt) || alt} loading={eager && !mode ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding={first ? "sync" : "async"} />
      </picture>
    );
  });
}
