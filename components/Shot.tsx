import { smallOf } from "@/lib/content";

/** A picture that fills its box; phones get the "-small" file. */
export default function Shot({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  return (
    <picture className="shot">
      <source media="(max-width: 767px)" srcSet={smallOf(src)} />
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
}
