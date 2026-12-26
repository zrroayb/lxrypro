// Pictures of the demo projects, rendered from lib/three/projects.ts with the same kit as the home page:
// public/projects/<slug>.webp (and <slug>-2.webp ... if a project has more views), each with a -small version for phones.
// Usage: npm run projects   (needs Playwright with Chromium). Check mode: node scripts/projects.cjs <folder> [slug]
const fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."), DST = path.resolve(process.argv[2] || path.join(ROOT, "public/projects")), only = process.argv[3];

const js = require("esbuild").buildSync({
  stdin: {
    resolveDir: ROOT,
    contents: `import {createStage} from "./lib/three/stage";import {models,projectScene} from "./lib/three/projects";import {site} from "./site.config";
      window.list=Object.entries(models).map(([k,m])=>[k,m.views.length]);
      window.shoot=async(k,i)=>{const s=await createStage({host:document.body,story:["p"],colors:{...site.scene,...models[k].colors},mobile:false,fixedQuality:true,library:{p:projectScene(models[k],models[k].views[i])}});
      s.renderNow();const c=document.querySelector("canvas"),m=document.createElement("canvas");m.width=1200;m.height=900;const g=m.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(c,0,0,1200,900);
      return [c.toDataURL("image/webp",.88),m.toDataURL("image/webp",.8)]}`,
  },
  bundle: true, write: false, format: "iife", tsconfig: path.join(ROOT, "tsconfig.json"),
}).outputFiles[0].text;

(async () => {
  fs.mkdirSync(DST, { recursive: true });
  const web = http.createServer((q, r) => (r.setHeader("content-type", q.url === "/a.js" ? "text/javascript" : "text/html"), r.end(q.url === "/a.js" ? js : `<!doctype html><style>body{margin:0;height:100vh}canvas{display:block}</style><body><script src="/a.js"></script>`))).listen(0, "127.0.0.1");
  await new Promise((ok) => web.once("listening", ok));
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
    page.setDefaultTimeout(120000);
    page.on("pageerror", (e) => console.log("page error:", e.message));
    page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 900)));
    await page.goto(`http://127.0.0.1:${web.address().port}/`);
    return page;
  };
  const first = await open(), list = (await first.evaluate(() => window.list)).filter(([k]) => !only || k === only);
  await first.close();
  await Promise.all(list.map(async ([slug, n]) => { for (let i = 0; i < n; i++) {
    const page = await open(), urls = await page.evaluate(([k, v]) => window.shoot(k, v), [slug, i]);
    for (const [n, url] of urls.entries()) {
      const file = path.join(DST, `${slug}${i ? `-${i + 1}` : ""}${n ? "-small" : ""}.webp`);
      fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      console.log(path.basename(file), Math.round(fs.statSync(file).size / 1024) + " KB");
    }
    await page.close();
  } }));
  await browser.close();
  web.close();
})().catch((e) => (console.error(e), process.exit(1)));
