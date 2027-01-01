/**
 * Checks the built site in a real browser: npm run build && npm run check
 * Every page on a computer and on a phone, its words for search engines, links, the form, the opening film, the walk into a house, and the rules of public/_headers.
 * Needs Playwright, which is not a dependency of the site: npm i --no-save playwright && npx playwright install chromium
 */
const { chromium } = require("playwright"), fs = require("node:fs"), path = require("node:path"), { serve } = require("./serve.cjs");
const OUT = path.resolve(__dirname, "../out"), bad = [], ok = (what, yes) => yes || bad.push(what);
const WALKS = Object.fromEntries([...fs.readFileSync(path.resolve(__dirname, "../site.config.ts"), "utf8").matchAll(/"([\w-]+)": \{ name: "(yuru[\w-]*)"/g)].map((m) => m.slice(1)));
const pages = fs.readdirSync(OUT, { recursive: true }).filter((f) => /^(tr|en)\/(.*\/)?index\.html$/.test(f)).map((f) => "/" + f.replace("index.html", "")).sort();

(async () => {
  const s = await serve(), b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const tab = async (o) => {
    const p = await (await b.newContext(o)).newPage();
    p.on("pageerror", (e) => bad.push(`${p.url()} ${e.message}`));
    p.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && bad.push(`${p.url()} ${m.text().slice(0, 200)}`));
    p.on("request", (r) => /^http/.test(r.url()) && !r.url().startsWith(s.url) && bad.push(`the page calls another server: ${r.url()}`));
    p.on("response", (r) => r.status() >= 400 && !r.url().includes("/yok/") && bad.push(`${r.status()} ${r.url()}`));
    return p;
  };
  const wide = { viewport: { width: 1440, height: 900 } }, phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, titles = new Map(), links = new Set();
  const walk = async (o, list) => {
    const p = await tab(o);
    for (const u of list) {
      const r = await p.goto(s.url + u), x = await p.evaluate(() => ({
        over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll("h1").length, noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length,
        title: document.title, text: document.querySelector("meta[name=description]")?.content ?? "", data: [...document.querySelectorAll("script[type='application/ld+json']")].map((e) => e.textContent),
        links: [...document.links].map((a) => a.getAttribute("href")).filter((h) => h.startsWith("/")).map((h) => h.split(/[?#]/)[0]),
      }));
      ok(`${u} ${r.status()}`, r.status() === 200);
      ok(`${u} is ${x.over}px too wide`, x.over <= 0);
      ok(`${u} has ${x.h1} h1`, x.h1 === 1);
      ok(`${u}: ${x.noAlt} pictures without alt`, !x.noAlt);
      ok(`${u} description is ${x.text.length} letters`, x.text.length >= 70 && x.text.length <= 190);
      ok(`${u} has no facts for search engines`, x.data.length === 1 && JSON.parse(x.data[0])["@graph"].length > 1);
      ok(`${u} has the title of ${titles.get(x.title)}`, (titles.get(x.title) ?? u) === u);
      titles.set(x.title, u);
      x.links.forEach((l) => links.add(l));
    }
    // the cookie page says: no cookies, one record in the browser, nobody else involved
    const left = await p.context().storageState();
    ok(`the site sets cookies: ${left.cookies.map((c) => c.name)}`, !left.cookies.length);
    ok(`the site stores more than the cookie page says: ${JSON.stringify(left.origins)}`, left.origins.every((g) => g.localStorage.every((e) => e.name === "hour")));
  };
  const half = Math.ceil(pages.length / 2);
  const film = async () => {
    const p = await tab(wide);
    await p.goto(`${s.url}/tr/`);
    await p.waitForSelector(".rise[data-film=over]", { timeout: 40000 }).catch(() => bad.push("the opening film does not reach its end"));
  };
  // an iPhone may link the phone number before the page starts, and it refuses the film while it saves power; the sunset and the moving page must be there all the same
  const iphone = async () => {
    const p = await (await b.newContext(phone)).newPage();
    await p.addInitScript(() => {
      HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("", "NotAllowedError"));
      document.addEventListener("DOMContentLoaded", () => { const w = document.createTreeWalker(document.body, 4), list = []; while (w.nextNode()) if (/\+\d[\d ]{9,}/.test(w.currentNode.data) && !w.currentNode.parentElement.closest("script")) list.push(w.currentNode); window.linked = list.length; for (const n of list) { const a = document.createElement("a"); n.replaceWith(a); a.append(n); } });
    });
    await p.goto(`${s.url}/tr/`);
    await p.waitForSelector(".rise[data-sharp]", { timeout: 15000 }).catch(() => bad.push("a refused film does not leave the sunset"));
    const x = await p.evaluate(() => ({ linked: window.linked, live: document.documentElement.classList.contains("live"), low: document.querySelector(".rise .pill").getBoundingClientRect().bottom - innerHeight }));
    ok("the phone number test finds no number", x.linked > 0);
    ok("a page changed by Safari no longer moves", x.live);
    ok(`the button on the first screen is ${Math.round(x.low)}px too low`, x.low < -20);
  };
  const calm = async () => {
    const p = await tab({ ...wide, reducedMotion: "reduce" });
    let n = 0;
    p.on("request", (r) => /film.*mp4/.test(r.url()) && n++);
    await p.goto(`${s.url}/tr/`);
    await p.waitForTimeout(1500);
    ok("the film loads although less motion is asked for", !n);
  };
  const form = async () => {
    const p = await tab(wide);
    await p.goto(`${s.url}/tr/iletisim/`);
    await p.click("form button");
    ok("the empty form says nothing", (await p.textContent("[data-result]")).length > 3);
    await p.fill("form input[autocomplete=name]", "Deneme");
    await p.fill("[data-reachable]", "deneme@example.com");
    await p.click("form button");
    ok("the form goes without the privacy notice", (await p.textContent("[data-result]")) === (await p.getAttribute("form", "data-unread")));
    await p.check("form [type=checkbox]");
    await p.click("form button");
    ok("the complete form does not go", (await p.textContent("[data-result]")) === (await p.getAttribute("form", "data-sent")));
    const r = await p.goto(`${s.url}/tr/yok/`);
    ok("a missing page is not a 404", r.status() === 404 && (await p.locator("h1").count()) === 1);
    ok("no content rules", /default-src/.test((await p.request.get(`${s.url}/tr/`)).headers()["content-security-policy"] ?? ""));
  };
  // one small scroll walks into the house and the page stays; the next one goes on to the text
  const walkIn = async () => {
    const p = await tab(wide), now = () => p.evaluate(() => [scrollY, document.querySelector(".walk").classList.contains("is-in")]);
    await p.goto(`${s.url}/tr/projeler/revakli-ev/`);
    await p.waitForFunction(() => document.querySelector(".walk video").readyState >= 3);
    await p.mouse.move(700, 400);
    await p.mouse.wheel(0, 100);
    await p.waitForSelector(".walk.is-in", { timeout: 20000 }).catch(() => bad.push("one scroll does not lead into the house"));
    ok("the page moved during the walk", (await now())[0] === 0);
    await p.waitForTimeout(400);
    await p.mouse.wheel(0, 300);
    await p.waitForTimeout(800);
    ok("the page is stuck after the walk", (await now())[0] > 100);
    for (const [house, w] of Object.entries(WALKS)) for (const k of ["", "-ay", "-dar", "-dar-ay"]) ok(`${house}: no film ${w}${k}`, fs.existsSync(path.join(OUT, "koleksiyon", `${w}${k}.mp4`)));
  };
  const wall = async () => {
    const p = await tab(wide), view = p.locator("[data-wall-view]");
    await p.goto(`${s.url}/tr/`);
    await view.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: "instant" }));
    await p.waitForTimeout(2500);
    const at = () => view.evaluate((e) => e.scrollLeft), from = await at();
    await p.mouse.move(900, 400);
    await p.mouse.down();
    await p.mouse.move(500, 400, { steps: 12 });
    await p.waitForTimeout(200);
    const went = (await at()) - from;
    ok(`the wall follows the hand ${Math.round(went)}px instead of 400`, Math.abs(went - 400) < 5);
    await p.mouse.up();
  };
  await Promise.all([walk(wide, pages.slice(0, half)), walk(wide, pages.slice(half)), walk(phone, pages.slice(0, half)), walk(phone, pages.slice(half)), film(), iphone(), calm(), form(), wall(), walkIn()]);
  for (const l of links) ok(`broken link ${l}`, fs.existsSync(path.join(OUT, l, l.endsWith("/") ? "index.html" : "")));
  await b.close();
  s.close();
  console.log(bad.length ? [...new Set(bad)].join("\n") : `OK: ${pages.length} pages, ${links.size} links`);
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
