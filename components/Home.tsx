import { projects, t } from "@/lib/content";
import { href } from "@/lib/paths";
import type { Locale } from "@/site.config";
import Bay from "./Bay";
import Shot from "./Shot";

export default function Home({ locale }: { locale: Locale }) {
  const h = t(locale).home;
  return (
    <main id="icerik" className="home">
      <Bay locale={locale}>
        <section className="tales">
          <h2>{h.projectsTitle}</h2>
          {projects(locale).map((p) => (
            <a key={p.slug} className="tale" data-grow href={href(locale, { page: "projects", slug: p.slug })}>
              <figure data-deep><Shot src={`/projects/${p.slug}.webp`} alt="" /></figure>
              <div><h3>{p.name}</h3><p>{p.text}</p><u>{h.see}</u></div>
            </a>
          ))}
        </section>
        <section className="touch">
          <div><h2>{h.materialsTitle}</h2><p>{h.materialsText}</p></div>
          <figure data-deep><Shot src="/photos/gecit.webp" alt="" /></figure>
          <figure data-deep><Shot src="/brand/numune.webp" alt="" /></figure>
          <figure data-deep><Shot src="/photos/teras.webp" alt="" /></figure>
          <dl>{h.materials.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
        </section>
        <section className="work">
          <h2>{h.promisesTitle}</h2>
          <dl>{h.promises.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>)}</dl>
        </section>
      </Bay>
    </main>
  );
}
