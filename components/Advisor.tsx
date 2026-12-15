import Logo from "./Logo";
import { advisor } from "@/lib/content";
import { t, type Locale } from "@/lib/i18n";

export default function Advisor({ locale }: { locale: Locale }) {
  const d = t(locale);
  return (
    <section id="contact" className="bg-navy text-white">
      <div className="mx-auto grid max-w-[1600px] gap-16 px-6 py-28 md:grid-cols-12 md:px-12 md:py-40">
        <div className="md:col-span-7">
          <p className="label text-accent-on-navy" data-fade>{d.advisor}</p>
          <h2 className="display mt-8 text-5xl md:text-7xl" data-reveal>
            <span>{d.viewing}</span>
          </h2>
          <p className="italic-line mt-8 max-w-xl text-xl text-white/70" data-fade>{d.tagline}</p>
        </div>
        <div className="flex flex-col justify-end gap-10 md:col-span-5" data-fade>
          <div>
            <p className="text-2xl">{advisor.name}</p>
            <a href={`tel:${advisor.tel}`} className="link-underline mt-2 inline-block text-2xl text-white/80">
              {advisor.phone}
            </a>
          </div>
          <div className="flex flex-wrap gap-4">
            <a href={`tel:${advisor.tel}`} className="label border border-white/40 px-7 py-4 transition-colors hover:border-white hover:bg-white hover:text-navy">
              {d.call}
            </a>
            <a href={advisor.whatsapp} target="_blank" rel="noopener noreferrer" className="label bg-accent-on-navy px-7 py-4 text-navy transition-colors hover:bg-white">
              {d.whatsapp}
            </a>
          </div>
          <p className="label text-white/50">{d.office} · {advisor.office}</p>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 border-t border-white/10 px-6 py-10 text-white/50 md:flex-row md:items-center md:justify-between md:px-12">
        <Logo tone="light" className="text-white" />
        <a href="https://bielinvest.com" className="label link-underline pb-1">{d.fullPortfolio}</a>
        <p className="label">© 2026 BIEL Invest. {d.rights}</p>
      </div>
    </section>
  );
}
