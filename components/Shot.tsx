import { nightOf, smallOf } from "@/lib/content";
import { site } from "@/site.config";

/** A picture that fills its box; phones get the "-small" file. With `modes` the night has its own picture, "<name>-gece" or the one in `night`. */
export default function Shot({ src, alt, eager, modes, night }: { src: string; alt: string; eager?: boolean; modes?: boolean; night?: { src: string; alt: string } }) {
  return (modes ? (["day", "night"] as const) : ([undefined] as const)).map((mode) => {
    const file = mode === "night" ? night?.src ?? nightOf(src) : src;
    return (
      <picture key={file} className={mode ? `shot by-${mode}` : "shot"}>
        <source media="(max-width: 767px)" srcSet={smallOf(file)} />
        <img src={file} alt={(mode === "night" && night?.alt) || alt} loading={eager && (!mode || mode === site.firstMode) ? "eager" : "lazy"} decoding="async" />
      </picture>
    );
  });
}
