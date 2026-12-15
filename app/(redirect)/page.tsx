export const metadata = { title: "BIEL Invest · The Collection" };

/** Static export: send "/" to the English edition. */
export default function RootPage() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/en/" />
      <script dangerouslySetInnerHTML={{ __html: "location.replace('/en/')" }} />
      <a href="/en/">The Collection</a>
    </>
  );
}
