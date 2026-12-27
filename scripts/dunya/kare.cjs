// Koyun kendi görüntüsünden sabit görseller: public/dunya/ilk(-small).webp ve ev-<slug>.webp. Önce: npm run build && npm start
// node scripts/dunya/kare.cjs http://localhost:3000/tr/ [ilk|ev] [0-3]   (playwright gerekir)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const url = process.argv[2], to = path.join(__dirname, "../../public/dunya"), only = process.argv[3], [from, upto] = (process.argv[4] || "0-99").split("-").map(Number);
const HIDE = ".head,.bay-first,.bay-row *,.bay-floors,.bay-view>picture{visibility:hidden!important}.bay-view::before,.bay-view::after{display:none!important}.bay-view canvas{transition:none!important}";
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const open = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(url + "?tam"); await p.waitForSelector(".bay.is-ready", { timeout: 60000 }); await p.addStyleTag({ content: HIDE }); return p; };
  const save = async (p, name) => { const f = path.join(to, name + ".png"); await p.screenshot({ path: f, timeout: 60000 }); execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[1][:-3]+'webp',quality=80,method=6)", f]); fs.unlinkSync(f); };
  if (only !== "ev") for (const [w, h, name] of [[1600, 956, "ilk"], [600, 1300, "ilk-small"]]) { const p = await open(w, h); await p.waitForTimeout(2500); await save(p, name); await p.close(); }
  if (only !== "ilk") {
    const p = await open(1200, 750), n = await p.locator("[data-model]").count(), names = await p.$eval("[data-bay]", (e) => JSON.parse(e.dataset.bay));
    await p.evaluate(() => { const r = document.querySelector(".bay-stay"); scrollTo({ top: r.getBoundingClientRect().top + scrollY + 60, behavior: "instant" }); });
    for (let i = from; i !== names.first; i += Math.sign(names.first - from)) await p.evaluate((d) => document.querySelector(`[data-go="${d}"]`).click(), Math.sign(from - names.first));
    for (let i = from; i < Math.min(n, upto + 1); i++) { await p.waitForTimeout(6000); await save(p, "ev-" + names.slugs[i]); await p.evaluate(() => document.querySelector('[data-go="1"]').click()); }
  }
  await b.close();
})();
