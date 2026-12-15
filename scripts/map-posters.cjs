// Stills of the 3D map for visitors without WebGL, JavaScript or motion:
// public/terrain/poster-desktop.jpg and poster-mobile.jpg, taken from the built site.
// Usage: npm run build && node scripts/map-posters.cjs   (needs Playwright with Chromium)
// Run it again after changing the terrain or the camera (lib/map/scene.ts), then build again.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const OUT = path.join(root, "out");
const DST = path.join(root, "public/terrain");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".mp4": "video/mp4" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(OUT, p);
  if (!file.startsWith(OUT) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const shots = [
    { name: "poster-desktop.jpg", viewport: { width: 1600, height: 1000 }, dpr: 1 },
    { name: "poster-mobile.jpg", viewport: { width: 390, height: 844 }, dpr: 2 },
  ];
  for (const s of shots) {
    const page = await browser.newPage({ viewport: s.viewport, deviceScaleFactor: s.dpr });
    await page.addInitScript(() => (window.name = "biel:seen"));
    await page.goto(`${base}/en/`);
    await page.waitForTimeout(1500);
    const start = await page.evaluate(() => document.querySelector("[data-map]").getBoundingClientRect().top + window.scrollY);
    // step down to the settled view so the map loads on the way
    for (const f of [-0.5, 0, 0.6, 1.0, 1.33]) {
      await page.evaluate((y) => window.scrollTo(0, y), start + s.viewport.height * f);
      await page.waitForTimeout(f < 1 ? 2500 : 4000);
    }
    const ready = await page.evaluate(() => document.querySelector("[data-map]").classList.contains("is-ready"));
    if (!ready) throw new Error("the map did not start (WebGL unavailable?)");
    // the map only: no title, pins, shade or header
    await page.addStyleTag({ content: ".map-intro,.map-shade,header{visibility:hidden!important}.map-pins{display:none!important}" });
    await page.waitForTimeout(600);
    const stage = await page.$("[data-map-stage]");
    await stage.screenshot({ path: path.join(DST, s.name), type: "jpeg", quality: 82 });
    console.log(s.name, Math.round(fs.statSync(path.join(DST, s.name)).size / 1024), "KB");
    await page.close();
  }
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  server.close();
  process.exit(1);
});
