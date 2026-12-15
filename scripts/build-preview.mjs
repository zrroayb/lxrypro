// Turns the Next.js static export (out/) into a self-contained preview (preview/)
// that works in a sandboxed viewer: no Next.js runtime, relative paths only,
// plain page-to-page links, motion from lib/motion/engine.ts bundled for the browser.
// Usage: npm run build && node scripts/build-preview.mjs
import fs from "node:fs";
import path from "node:path";
import { buildSync } from "esbuild";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(root, "out");
const DST = path.join(root, "preview");
const SEARCH =
  "A showcase website for BIEL Invest's top-tier residences around Bodrum: residences with prices, key figures, photo galleries and an advisor contact, in English, Russian and Turkish. Editorial layout on off-white with navy bands, full-bleed photography, a 3D relief map of the Bodrum peninsula with area pins, and slow scroll motion.";

fs.rmSync(DST, { recursive: true, force: true });
fs.mkdirSync(path.join(DST, "assets"), { recursive: true });

// CSS: one file; fonts come from Google Fonts in the preview, so the bundled @font-face rules go
const cssDir = path.join(OUT, "_next/static/css");
let css = fs.readdirSync(cssDir).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(cssDir, f), "utf8")).join("\n");
css = css.replace(/@font-face\{[^}]*\}/g, "");
fs.writeFileSync(path.join(DST, "assets/site.css"), css);

// Libraries load from CDNs the viewer allows; motion is our own file
const FONTS = "https://fonts.googleapis.com/css2?family=Lora:ital@1&family=Montserrat:wght@300;400&family=Poppins:wght@300;400&display=swap";
const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js",
  "https://cdn.jsdelivr.net/npm/lenis@1.3.29/dist/lenis.min.js",
];
buildSync({
  entryPoints: [path.join(root, "scripts/preview/entry.ts")],
  outfile: path.join(DST, "assets/motion.js"),
  bundle: true,
  format: "iife",
  target: "es2019",
  minify: false,
  legalComments: "none",
});
// the 3D map with three.js, loaded by motion.js only when the map comes near
buildSync({
  entryPoints: [path.join(root, "lib/map/scene.ts")],
  outfile: path.join(DST, "assets/map.js"),
  bundle: true,
  format: "iife",
  globalName: "BielMap",
  target: "es2020",
  minify: true,
  legalComments: "none",
});
for (const dir of ["properties", "hero", "film", "terrain"]) fs.cpSync(path.join(OUT, dir), path.join(DST, dir), { recursive: true });
fs.copyFileSync(path.join(OUT, "favicon.svg"), path.join(DST, "favicon.svg"));

function relUrl(abs, prefix) {
  const [p, hash = ""] = abs.split("#");
  const [file, query = ""] = p.split("?");
  let target = file.replace(/^\//, "");
  if (target === "" || target.endsWith("/")) target += "index.html";
  if (target.startsWith("_next/static/css/")) target = "assets/site.css";
  return prefix + target + (query ? `?${query}` : "") + (hash ? `#${hash}` : "");
}

function convert(html, depth) {
  const prefix = "../".repeat(depth);
  // drop the Next.js runtime: every script except the tiny 'js' class switch
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (s) => (s.length < 120 && s.includes("classList.add('js')") ? s : ""));
  html = html.replace(/<link[^>]+as="script"[^>]*\/?>/g, "");
  html = html.replace(/<link[^>]+rel="stylesheet"[^>]*\/?>/g, "");
  // root-relative URLs -> relative
  html = html.replace(/(href|src)="(\/[^"]*)"/g, (_, attr, url) => `${attr}="${relUrl(url, prefix)}"`);
  html = html.replace(/srcSet="([^"]*)"/gi, (_, set) => `srcset="${set.replace(/(^|,\s*)(\/[^\s,]+)/g, (m, sep, url) => sep + relUrl(url, prefix))}"`);
  html = html.replace(
    "</head>",
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/><link rel="stylesheet" href="${FONTS.replace(/&/g, "&amp;")}"/><link rel="stylesheet" href="${prefix}assets/site.css"/></head>`,
  );
  const libs = [...LIBS, `${prefix}assets/motion.js`].map((src) => `<script src="${src}"></script>`).join("");
  return html.replace("</body>", `${libs}</body>`);
}

const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory() && !["_next", "properties", "404"].includes(e.name)) walk(full);
    else if (e.name === "index.html" && dir !== OUT) pages.push(path.relative(OUT, full));
  }
})(OUT);

for (const rel of pages) {
  const depth = rel.split("/").length - 1;
  const html = convert(fs.readFileSync(path.join(OUT, rel), "utf8"), depth);
  fs.mkdirSync(path.join(DST, path.dirname(rel)), { recursive: true });
  fs.writeFileSync(path.join(DST, rel), html);
}

// Entry page: the English home at the root
let entry = convert(fs.readFileSync(path.join(OUT, "en/index.html"), "utf8"), 0);
entry = entry.replace(/(<title>[^<]*<\/title>)/, `$1<meta name="claude:search" content="${SEARCH}"/>`);
fs.writeFileSync(path.join(DST, "index.html"), entry);

const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`preview/: ${pages.length + 1} pages, ${count(DST)} files`);
