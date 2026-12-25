// Still pictures of every scene in site.config.ts, taken from the built site's own 3D:
// public/stills/<scene>-desktop.webp and -mobile.webp, plus "start" (the plot before the drawing).
// Shown before the 3D is ready, without WebGL or JavaScript, on weak devices and with "reduce motion".
// Usage: npm run build && npm run stills && npm run build   (needs Playwright with Chromium)
// Run it again whenever a scene, a material or the camera changes.
// Extra pictures for checking: node scripts/stills.cjs <folder> <desktop|mobile> 1:0.25 1:0.6 ...
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const { serve } = require("./serve.cjs");

const [folder, only, ...points] = process.argv.slice(2);
const DST = folder ? path.resolve(folder) : path.resolve(__dirname, "../public/stills");
const VIEWS = { desktop: { width: 1600, height: 1000, dpr: 1 }, mobile: { width: 390, height: 844, dpr: 2 } };

(async () => {
  fs.mkdirSync(DST, { recursive: true });
  const web = await serve();
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  await Promise.all(
    Object.entries(VIEWS).filter(([v]) => !only || v === only).map(async ([view, s]) => {
      const mobile = view === "mobile";
      const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: mobile, hasTouch: mobile });
      const page = await ctx.newPage();
      page.setDefaultTimeout(120000);
      page.on("pageerror", (e) => console.log("page error:", e.message));
      page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 900)));
      await page.addInitScript(() => (window.__forceGL = true));
      await page.goto(`${web.url}/tr/`);
      await page.waitForFunction(() => window.__stage);
      const plan = await page.evaluate(() => JSON.parse(document.querySelector("[data-story]").dataset.story));
      const stills = JSON.parse(await page.evaluate(() => document.querySelector("[data-story]").dataset.stills));
      const shots = points.length ? points.map((p) => [`${view}-${p.replace(":", "_")}`, ...p.split(":").map(Number), 1]) : [["start", 0, 0, 0], ...plan.map((id, i) => [id, i, stills[i], 1])];
      for (const [name, scene, share, intro] of shots) {
        const data = await page.evaluate(async ([i, q, n]) => {
          const g = window.__stage;
          g.introTo(n);
          g.scrollTo(i, q);
          g.renderNow();
          await g.settled(); // the page may have redrawn meanwhile, so set the moment again
          g.introTo(n);
          g.scrollTo(i, q);
          g.renderNow();
          return [document.querySelector("[data-stage] canvas").toDataURL("image/webp", 0.86), g.stats()];
        }, [scene, share, intro]);
        const file = path.join(DST, points.length ? `${name}.webp` : `${name}-${view}.webp`);
        fs.writeFileSync(file, Buffer.from(data[0].split(",")[1], "base64"));
        console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024) + " KB", JSON.stringify(data[1]));
      }
    }),
  );
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
