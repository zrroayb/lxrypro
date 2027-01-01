/**
 * Postları PNG olarak çizer: node scripts/post/uret.mjs [boş klasör] [yalnız bu id]
 * İçerik content/posts.json, marka site.config.ts, görseller public/. Playwright ister.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformSync } from "esbuild";
import { kalip, SIZES } from "./kalip.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const { code } = transformSync(fs.readFileSync(path.join(root, "site.config.ts"), "utf8"), { loader: "ts", format: "esm" });
const { site } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
export const brand = { name: site.name, word: site.logo.word, arches: site.logo.arches, light: site.colors.noon, dark: site.colors.night };
export const data = JSON.parse(fs.readFileSync(path.join(root, "content/posts.json"), "utf8"));

/** Çizilecek her şey: [ad, genişlik, yükseklik, html] */
export function jobs(k) {
  return [
    ...data.posts.map((d) => [d.id, ...SIZES.post, k[d.kind](d, SIZES.post)]),
    ...data.stories.map((d) => [d.id, ...SIZES.story, k[d.kind](d, SIZES.story, true)]),
    ...data.covers.map((d) => [d.id, 1080, 1080, k.kapak(d)]),
    ["marka", 1920, 1340, k.marka(data.brand)],
    ["yazilar", 1920, 1270, k.yazilar(data.posts)],
    ["profil", 1080, 1080, k.profil()],
    ["kartvizit-on", 1004, 650, k.kart()],
    ["kartvizit-arka", 1004, 650, k.kartArka(data.card)],
    ["dosya-kapagi", 1240, 1754, k.dosya(data.file)],
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.resolve(process.argv[2] ?? path.join(root, ".cache/post")), only = process.argv[3];
  fs.mkdirSync(out, { recursive: true });
  const pub = pathToFileURL(path.join(root, "public")).href;
  const k = kalip(brand, (src, css) => `<img alt="" src="${pub}/${src}" style="${css}">`);
  const faces = site.fonts.files.map((f) => `@font-face{font-family:"${f.family}";src:url(${pub}${f.src});font-weight:${f.weight};unicode-range:${f.range}}`).join("");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch(), page = await browser.newPage(), tmp = path.join(out, `.sayfa-${process.pid}.html`);
  let bad = 0;
  for (const [id, w, h, html] of jobs(k)) {
    if (only && id !== only) continue;
    await page.setViewportSize({ width: w, height: h });
    fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${faces}body{margin:0}</style>${html}`);
    await page.goto(pathToFileURL(tmp).href);
    /* inmeyen görsel ve imzaya değen yazı hatadır */
    const faults = await page.evaluate(async () => {
      await document.fonts.ready;
      const out = [...document.images].filter((i) => !i.naturalWidth).map((i) => "görsel yok: " + i.src);
      const title = document.querySelector("h1")?.parentElement.getBoundingClientRect();
      const marks = [...document.querySelectorAll("svg")].map((s) => s.getBoundingClientRect()).filter((r) => r.width < 300);
      if (title && marks.length && title.bottom > marks.at(-1).top - 24) out.push("yazı imzaya değiyor, kısaltın");
      return out;
    });
    for (const f of faults) { bad++; console.error(id, f); }
    await page.screenshot({ path: path.join(out, id + ".png") });
  }
  fs.rmSync(tmp, { force: true });
  await browser.close();
  console.log(bad ? `${bad} hata` : "tamam", out);
  process.exitCode = bad ? 1 : 0;
}
