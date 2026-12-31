/**
 * The first screen: on bare ground the measures of a house are drawn in the air, then scrolling builds it on that spot.
 * The camera never moves, so two frames may melt into each other and the text beside them stands still.
 * Frames: public/insaat/<gun|gece|dar|dargece>/<nn>.webp (scripts/marka/insaat.py). The red lines, the measures and the
 * level staff are drawn here, on top, from the corners in site.config.ts.
 */
import { Frames } from "./frames";

type At = [number, number];
type Shape = { ground: At[]; upper: At[]; pool: At[] };
type Set = { frames: Record<Kind, number>; ratio: Record<Kind, number>; stops: number[]; lines: Record<Kind, Shape>; level: Record<Kind, [number, number, number]>; sizes: string[]; lang: string };
type Kind = "wide" | "tall";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** the building starts and ends here on the way through the section; after it the finished house stands for a moment */
const FROM = 0.05, TO = 0.9;
/** how high the work has come at a point of the film, in metres */
const HEIGHT: At[] = [[0, 0], [0.13, 0], [0.19, -1.4], [0.335, -1.4], [0.375, 0], [0.44, 3.9], [0.49, 3.9], [0.535, 6.2], [0.7, 6.2], [0.79, 6.5], [1, 6.5]];
const heightAt = (q: number) => { const i = HEIGHT.findIndex(([x]) => x >= q); if (i < 1) return HEIGHT[0][1]; const [a, u] = HEIGHT[i - 1], [b, v] = HEIGHT[i]; return u + (v - u) * smooth(a, b, q); };

export function startRise(el: HTMLElement, to: (y: number, duration: number) => void): () => void {
  const set: Set = JSON.parse(el.dataset.rise!), view = el.querySelector<HTMLElement>("[data-rise-view]")!, canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!, marks = el.querySelector<HTMLElement>("[data-lines]")!;
  const stages = [...el.querySelectorAll<HTMLElement>("[data-stage]")], jumps = [...el.querySelectorAll<HTMLElement>("[data-jump]")], bars = jumps.map((b) => b.querySelector<HTMLElement>("b")!);
  const stop = new AbortController(), { signal } = stop, nf = new Intl.NumberFormat(set.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let kind: Kind = "wide", W = 0, H = 0, x0 = 0, y0 = 0, w = 0, h = 0, at = 0, want = 0, raf = 0, last = 0, near = false, now = -1, drawn = 0, shown = false, begun = 0, warm = false;
  const store = new Frames(() => wake(), signal);
  const night = () => document.documentElement.dataset.hour === "night";
  const url = (i: number) => `/insaat/${kind === "tall" ? "dar" : ""}${night() ? "gece" : kind === "tall" ? "" : "gun"}/${String(i).padStart(2, "0")}.webp`;
  // measures and level: real text over the canvas
  const label = (name: string) => { const p = document.createElement("span"); p.className = name; marks.append(p); return p; };
  const sizes = set.sizes.map((s) => { const p = label("rise-size"); p.textContent = s; return p; }), level = label("rise-level");

  const px = ([x, y]: At): At => [x0 + x * w, y0 + y * h];
  /** a line that is drawn from one end to the other */
  const line = (a: At, b: At, part: number) => { if (part <= 0) return; const [ax, ay] = px(a), [bx, by] = px(b); pen.moveTo(ax, ay); pen.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part); };
  const box = (c: At[], part: number, shown: number) => {
    if (part <= 0 || shown <= 0) return;
    const dark = document.documentElement.dataset.mode !== "day";
    const path = () => {
      pen.beginPath();
      for (let i = 0; i < 4; i++) {
        line(c[i], c[(i + 1) % 4], smooth(i * 0.09, 0.42 + i * 0.09, part));
        if (c.length > 4) line(c[i], c[i + 4], smooth(0.34 + i * 0.05, 0.66 + i * 0.05, part)), line(c[i + 4], c[4 + ((i + 1) % 4)], smooth(0.56 + i * 0.05, 0.86 + i * 0.05, part));
      }
    };
    const thin = W < 768 ? 1.3 : 1.8;
    path(); pen.strokeStyle = dark ? "#ff5a3c" : "#c42a14";
    if (dark) (pen.globalAlpha = shown * 0.22), (pen.lineWidth = thin * 5), pen.stroke();
    pen.globalAlpha = shown; pen.lineWidth = thin; pen.stroke(); pen.globalAlpha = 1;
  };
  const put = (p: HTMLElement, x: number, y: number, seen: number) => { p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; p.style.opacity = seen.toFixed(2); };

  const plan = (f: number) => {
    const n = set.frames[kind], a = Math.floor(f), list: number[] = [];
    for (let i = 0; i < 5; i++) for (const k of i ? [a + i + 1, a - i] : [a, a + 1]) if (k >= 0 && k < n) list.push(k);
    store.need(list.map(url));
  };
  const nearest = (f: number) => { for (let i = 0; i < 6; i++) for (const k of [f - i, f + i]) { const b = k >= 0 && k < set.frames[kind] ? store.get(url(k)) : null; if (b) return b; } return null; };
  const draw = (q: number) => {
    const n = set.frames[kind], f = q * (n - 1), a = Math.floor(f), mix = f - a;
    plan(f);
    const one = store.get(url(a)) ?? nearest(a), two = mix > 0.01 && a + 1 < n ? store.get(url(a + 1)) : null;
    pen.clearRect(0, 0, W, H);
    if (one) {
      pen.drawImage(one, x0, y0, w, h);
      if (two) (pen.globalAlpha = mix), pen.drawImage(two, x0, y0, w, h), (pen.globalAlpha = 1);
      if (!shown) (shown = true), el.classList.add("is-ready");
    } else if (shown && q > 0.02) return false;
    const L = set.lines[kind];
    pen.lineCap = "round";
    // each outline goes when what it stands for has been built
    box(L.pool, smooth(0.3, 1, drawn), 1 - smooth(0.17, 0.25, q));
    box(L.ground, smooth(0, 0.85, drawn), 1 - smooth(0.38, 0.44, q));
    box(L.upper, smooth(0.25, 1, drawn), 1 - smooth(0.5, 0.55, q));
    const ends: [At, At][] = [[L.ground[0], L.ground[1]], [L.ground[0], L.ground[3]]], early = smooth(0.8, 1, drawn) * (1 - smooth(0.1, 0.17, q));
    ends.forEach(([a, b], i) => { const [ax, ay] = px(a), [bx, by] = px(b); put(sizes[i], (ax + bx) / 2, (ay + by) / 2 + 20, early); });
    // the level staff beside the house
    const [sx, zero, metre] = set.level[kind], m = heightAt(q), x = clamp(x0 + sx * w, 22, W - 22), y = (v: number) => y0 + (zero - v * metre) * h, seen = smooth(0.7, 1, drawn), dark = document.documentElement.dataset.mode !== "day";
    if (seen) {
      pen.globalAlpha = seen; pen.strokeStyle = pen.fillStyle = dark ? "rgb(244 238 230 / 0.75)" : "rgb(29 27 24 / 0.62)"; pen.lineWidth = 1;
      pen.beginPath(); pen.moveTo(x, y(-1.4)); pen.lineTo(x, y(6.5));
      for (let v = -1; v <= 6; v++) pen.moveTo(x - (v % 3 ? 4 : 9), y(v)), pen.lineTo(x, y(v));
      pen.stroke();
      pen.strokeStyle = dark ? "#ff5a3c" : "#c42a14"; pen.lineWidth = 3; pen.beginPath(); pen.moveTo(x, y(0)); pen.lineTo(x, y(m)); pen.stroke(); pen.globalAlpha = 1;
    }
    level.textContent = `${m > 0.004 ? "+" : m < -0.004 ? "−" : "±"}${nf.format(Math.abs(m))} m`;
    put(level, x, y(m), seen);
    return true;
  };
  const words = (q: number) => {
    const s = set.stops, i = Math.max(0, s.findLastIndex((v) => q >= v - 0.0005));
    if (i !== now) { now = i; stages.forEach((e, k) => { e.classList.toggle("is-now", k === i); e.inert = k !== i; }); jumps.forEach((b, k) => b.setAttribute("aria-current", k === i ? "step" : "false")); }
    bars.forEach((b, k) => { b.style.transform = `scaleX(${clamp((q - s[k]) / ((s[k + 1] ?? 1) - s[k])).toFixed(3)})`; });
  };
  const film = (v: number) => clamp((v - FROM) / (TO - FROM));
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    at += (want - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(want - at) < 0.0002) at = want;
    begun ||= t;
    drawn = Math.max(clamp((t - begun - 350) / 2600), clamp(at / 0.04)); // the lines draw themselves once, sooner if the visitor goes on
    draw(film(at)); words(film(at));
    el.classList.toggle("is-on-way", at > 0.02);
    if (at !== want || drawn < 1) wake();
    else if (!warm && shown) { warm = true; store.ahead(Array.from({ length: set.frames[kind] }, (_, i) => url(i))); }
  };
  const wake = () => { if (near) raf ||= requestAnimationFrame(tick); };
  const where = () => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - H));
  const scroll = () => { if (near) (want = where()), wake(); };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), was = kind;
    W = view.clientWidth; H = view.clientHeight; kind = W / H < 0.9 ? "tall" : "wide";
    if (kind !== was) warm = false;
    const r = set.ratio[kind]; w = Math.max(W, H * r); h = w / r; x0 = (W - w) * (kind === "wide" ? 0.62 : 0.5); y0 = (H - h) * (kind === "wide" ? 1 : 0.6); // the same crop as the first picture has in globals.css
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0); scroll(); wake();
  };
  jumps.forEach((b, i) => b.addEventListener("click", () => {
    const s = set.stops, q = i ? s[i] + ((s[i + 1] ?? 1) - s[i]) * 0.72 : 0, goal = i ? FROM + q * (TO - FROM) : 0;
    to(el.getBoundingClientRect().top + window.scrollY + goal * (el.offsetHeight - H), clamp(Math.abs(goal - at) * 7, 1, 4));
  }, { signal }));
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) (at = want = where()), wake(); else store.drop(); }, { rootMargin: "40% 0px" });
  see.observe(el);
  window.addEventListener("scroll", scroll, { signal, passive: true });
  window.addEventListener("resize", size, { signal });
  window.addEventListener("mode", () => { warm = false; wake(); }, { signal });
  size();
  return () => { near = false; stop.abort(); see.disconnect(); cancelAnimationFrame(raf); store.end(); marks.replaceChildren(); };
}
