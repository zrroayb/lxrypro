// Share pictures (Open Graph) for every language: public/share-<locale>.jpg, from the evening still.
// Usage: npm run build && npm run stills && npm run share && npm run build
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const { serve } = require("./serve.cjs");
(async () => {
  const web = await serve(), browser = await chromium.launch(), OUT = path.resolve(__dirname, "../out");
  for (const l of fs.readdirSync(OUT).filter((d) => /^[a-z]{2}$/.test(d))) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
    await page.route(/\.js$/, (r) => r.abort()); // only text and styles are needed
    await page.goto(`${web.url}/${l}/`);
    await page.evaluate(async () => {
      const name = document.querySelector("h1").textContent, line = document.querySelector("[data-title] p").textContent;
      document.body.innerHTML = `<div style="position:fixed;inset:0"><img src="/stills/evening-desktop.webp" style="width:100%;height:100%;object-fit:cover;object-position:60% 40%"><div style="position:absolute;left:0;bottom:0;background:var(--paper);padding:36px 52px 40px 60px"><h1 style="font-size:84px"></h1><p style="font-size:30px;margin-top:16px"></p></div></div>`;
      document.querySelector("h1").textContent = name;
      document.querySelector("p").textContent = line;
      await document.querySelector("img").decode();
      await document.fonts.ready;
    });
    await page.screenshot({ path: path.resolve(__dirname, `../public/share-${l}.jpg`), type: "jpeg", quality: 86 });
  }
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
