// Share pictures (Open Graph) for every language: public/share-<locale>.jpg, the first screen: bare land with the measures of the house in the air.
// And one for every house, public/share-<house>-<locale>.jpg: its photograph or its model, with name, kind and size.
// Usage: npm run build && npm run share && npm run build
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const { serve } = require("./serve.cjs");
(async () => {
  const web = await serve(), browser = await chromium.launch(), OUT = path.resolve(__dirname, "../out");
  for (const l of fs.readdirSync(OUT).filter((d) => /^[a-z]{2}$/.test(d))) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.addInitScript(() => localStorage.setItem("hour", "noon"));
    await page.goto(`${web.url}/${l}/`);
    await page.waitForSelector(".rise.is-ready", { timeout: 30000 });
    await page.waitForTimeout(4500); // the red lines have been drawn
    await page.evaluate(() => document.querySelectorAll(".head nav, .head-small, .hours, .rise-bar, .rise-down, .rise-act").forEach((n) => n.remove()));
    await page.screenshot({ path: path.resolve(__dirname, `../public/share-${l}.jpg`), type: "jpeg", quality: 88 });
    // the houses: a clean page with the fonts and colours of the site
    const d = JSON.parse(fs.readFileSync(path.resolve(__dirname, `../content/${l}.json`), "utf8"));
    for (const m of JSON.parse(fs.readFileSync(path.resolve(__dirname, "../content/collection.json"), "utf8"))) {
      const line = `${m[l].kind} · ${new Intl.NumberFormat(l).format(m.area)} m² · ${d.status[m.status]}`;
      await page.evaluate(({ m, name, line }) => {
        document.documentElement.dataset.hour = m.project ? "noon" : "night"; document.documentElement.dataset.mode = m.project ? "day" : "night";
        document.body.innerHTML = m.project
          ? `<div style="position:fixed;inset:0;z-index:99;color:#fffaf2"><img src="/projects/${m.page}.webp" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 55%;filter:none"><i style="position:absolute;inset:0;background:linear-gradient(transparent 45%,rgb(20 14 10/.78))"></i><div style="position:absolute;left:60px;bottom:46px"></div></div>`
          : `<div style="position:fixed;inset:0;z-index:99;color:#f6ecdf;background:radial-gradient(60% 80% at 50% 38%,#4a2a1c,#1d120f)"><img src="/koleksiyon/${m.slug}.webp" style="position:absolute;left:215px;top:-32px;width:770px;height:auto;max-width:none;filter:none"><div style="position:absolute;left:60px;bottom:46px"></div></div>`;
        const box = document.querySelector("body > div > div"), a = document.createElement("div"), b = document.createElement("div");
        a.textContent = name; a.style.cssText = "font:400 74px/1.05 var(--display);letter-spacing:-0.022em";
        b.textContent = line; b.style.cssText = "margin-top:14px;font-size:27px";
        box.append(a, b);
      }, { m, name: m[l].name, line });
      await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.resolve(__dirname, `../public/share-${m.page}-${l}.jpg`), type: "jpeg", quality: 86 });
    }
    await page.close();
  }
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
