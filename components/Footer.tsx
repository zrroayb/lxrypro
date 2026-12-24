import { t } from "@/lib/content";
import { site, type Locale } from "@/site.config";

export default function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="foot">
      <span>{site.name}</span>
      <p>{t(locale).demo}</p>
    </footer>
  );
}
