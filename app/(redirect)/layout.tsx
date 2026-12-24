import { site } from "@/site.config";

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.defaultLocale}>
      <body>{children}</body>
    </html>
  );
}
