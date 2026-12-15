import Link from "next/link";
import Logo from "./Logo";
import { locales, t, type Locale } from "@/lib/i18n";

export default function Header({ locale, path = "", tone = "light" }: { locale: Locale; path?: string; tone?: "light" | "dark" | "split" }) {
  const d = t(locale);
  // "split": logo sits on the paper panel, nav sits on the photo (desktop only)
  const color = tone === "light" ? "text-white" : "text-ink";
  const navColor = tone === "split" ? "md:text-white" : "";
  return (
    <header className={`absolute inset-x-0 top-0 z-30 ${color}`}>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-6 md:px-12 md:py-8">
        <Link href={`/${locale}/`} className="shrink-0">
          <Logo tone={tone === "light" ? "light" : "dark"} />
        </Link>
        <nav className={`flex items-center gap-6 md:gap-10 ${navColor}`}>
          <Link href={`/${locale}/#collection`} className="label link-underline hidden pb-1 md:inline">
            {d.collection}
          </Link>
          <Link href={`/${locale}${path}/#contact`} className="label link-underline hidden pb-1 md:inline">
            {d.contact}
          </Link>
          <span className="flex items-center gap-3">
            {locales.map((l) => (
              <Link
                key={l}
                href={`/${l}${path}/`}
                hrefLang={l}
                aria-current={l === locale ? "true" : undefined}
                className={`label pb-1 ${l === locale ? "opacity-100" : "opacity-50 hover:opacity-100"} transition-opacity`}
              >
                {l}
              </Link>
            ))}
          </span>
        </nav>
      </div>
    </header>
  );
}
