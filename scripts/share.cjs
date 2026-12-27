// Share pictures (Open Graph) for every language: public/share-<locale>.jpg, the row of house models at night with the slogan under it.
// Usage: npm run build && npm run share && npm run build
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const { serve } = require("./serve.cjs");
(async () => {
  const web = await serve(), browser = await chromium.launch(), OUT = path.resolve(__dirname, "../out");
  for (const l of fs.readdirSync(OUT).filter((d) => /^[a-z]{2}$/.test(d))) {
    const { tagline } = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../content/${l}.json`), "utf8"));
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.addInitScript(() => localStorage.setItem("mode", "night"));
    await page.goto(`${web.url}/${l}/`);
    await page.waitForFunction(() => +document.querySelector(".show").style.getPropertyValue("--lit") > 0.99, null, { timeout: 30000 });
    await page.waitForTimeout(3500); // the neighbours come out of the dark
    await page.evaluate((text) => {
      document.querySelectorAll(".head nav, .head-small, .sun, .show-nav, .show-list").forEach((n) => n.remove());
      const p = document.createElement("p");
      p.textContent = text;
      p.style.cssText = "position:absolute;z-index:3;left:0;right:0;bottom:52px;text-align:center;font:400 62px/1.1 var(--display);letter-spacing:-0.022em";
      document.querySelector(".show").append(p);
    }, tagline);
    await page.screenshot({ path: path.resolve(__dirname, `../public/share-${l}.jpg`), type: "jpeg", quality: 88 });
    await page.close();
  }
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
