// Share pictures (Open Graph) for every language: public/share-<locale>.jpg, from the first screen of the home page.
// Usage: npm run build && npm run share && npm run build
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
      document.querySelectorAll(".head nav, .head-small").forEach((n) => n.remove());
      document.documentElement.classList.remove("live"); // as without the film
      await Promise.all([...document.querySelectorAll(".open img")].map((i) => i.decode()));
      await document.fonts.ready;
    });
    await page.screenshot({ path: path.resolve(__dirname, `../public/share-${l}.jpg`), type: "jpeg", quality: 86 });
  }
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
