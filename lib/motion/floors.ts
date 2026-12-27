/**
 * The house that opens: ground floor, upper floor and roof are three transparent pictures from the same camera.
 * Scrolling lifts the roof, then the upper floor, and turns the house a little on the way.
 * Pictures: public/koleksiyon/kat/<floor>-<frame>.webp by day, public/koleksiyon/kat-ay by night; phones take every second frame in the "-small" size.
 */
type Set = { frames: number; ratio: number; lift: number[] };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => { const t = clamp(v); return t * t * t * (t * (6 * t - 15) + 10); };
/** where on the way each floor starts and stops lifting; the text of a floor comes on with it, the ground floor last */
const UP = [[0.66, 0.66], [0.38, 0.64], [0.08, 0.36]], TEXT = [0.1, 0.4, 0.66];

export function startFloors(el: HTMLElement): () => void {
  const set: Set = JSON.parse(el.dataset.floors!), view = el.firstElementChild as HTMLElement, canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!;
  const notes = [...el.querySelectorAll<HTMLElement>("[data-floor]")], abort = new AbortController(), { signal } = abort;
  const phone = window.matchMedia("(max-width: 767px)").matches, every = phone ? 2 : 1;
  const tall = window.matchMedia("(max-width: 767px) and (min-height: 541px), (max-width: 1023px) and (orientation: portrait)").matches;
  const sets: (ImageBitmap | undefined)[][][] = [[[], [], []], [[], [], []]], asked = [false, false];
  const isNight = () => +(document.documentElement.dataset.mode !== "day");
  let mode = isNight(), moon = mode;
  let W = 0, H = 0, at = 0, want = 0, raf = 0, last = 0, alive = true, near = false;

  const load = async () => {
    const q = mode, pics = sets[q];
    if (asked[q]) return;
    asked[q] = true;
    // the first view, then the end, then everything between
    const all = Array.from({ length: Math.ceil(set.frames / every) }, (_, i) => i * every), order = [...new globalThis.Set([all[0], all[all.length - 1], ...all])];
    const jobs = order.flatMap((f) => [0, 1, 2].map((k) => [k, f]));
    const work = async () => {
      for (let j = jobs.shift(); j && alive; j = jobs.shift()) {
        const [k, f] = j;
        try {
          const b = await createImageBitmap(await (await fetch(`/koleksiyon/kat${q ? "-ay" : ""}/${k}-${String(f).padStart(2, "0")}${phone ? "-small" : ""}.webp`, { signal })).blob());
          if (alive) (pics[k][f] = b), wake(); else b.close();
        } catch {}
      }
    };
    await Promise.all([work(), work(), work(), work()]);
  };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5);
    W = view.clientWidth; H = view.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.imageSmoothingQuality = "high"; scroll();
  };
  /** the nearest frame that all three floors have, so that they always fit each other */
  const frame = (q: number, f: number) => {
    const pics = sets[q];
    let best = -1;
    for (let i = 0; i < set.frames; i++) if (pics[0][i] && pics[1][i] && pics[2][i] && (best < 0 || Math.abs(i - f) < Math.abs(best - f))) best = i;
    return best;
  };
  const draw = () => {
    const f = [0, 1].map((q) => frame(q, at * (set.frames - 1)));
    pen.clearRect(0, 0, W, H);
    if (f[0] < 0 && f[1] < 0) return;
    el.classList.add("is-ready");
    const w = tall ? Math.min(W * 1.06, H * 0.62) : Math.min(W * 0.64, H * 1.12), up = (k: number) => set.lift[k] * w * ease((at - UP[k][0]) / (UP[k][1] - UP[k][0] || 1));
    const x = tall ? W / 2 - w / 2 : W * 0.655 - w / 2, y = H * (tall ? 0.42 : 0.5) - (0.825 * w - up(2)) / 2; // the whole stack stays in the middle
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, w * 0.56);
    const dark = moon > 0.5 ? "2,3,7" : "70,50,32", deep = moon > 0.5 ? [0.8, 0.5] : [0.4, 0.2];
    g.addColorStop(0, `rgba(${dark},${deep[0]})`); g.addColorStop(0.7, `rgba(${dark},${deep[1]})`); g.addColorStop(1, `rgba(${dark},0)`);
    pen.save(); pen.globalAlpha = Math.abs(moon * 2 - 1); pen.translate(x + w / 2, y + w * 0.47); pen.scale(1, 0.42); pen.fillStyle = g; pen.fillRect(-w, -w, 2 * w, 2 * w); pen.restore();
    for (let k = 0; k < 3; k++) for (const q of [0, 1]) if (f[q] >= 0 && (q ? moon > 0 : moon < 1)) (pen.globalAlpha = q ? moon : 1), pen.drawImage(sets[q][k][f[q]]!, x, y - up(k), w, w / set.ratio);
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    at += (want - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(want - at) < 0.0004) at = want;
    if (frame(mode, 0) >= 0) moon = Math.abs(mode - moon) < 0.004 ? mode : moon + (mode - moon) * (1 - Math.exp(-dt * 3.2));
    draw();
    const now = TEXT.filter((q) => at >= q).length - 1;
    notes.forEach((n, i) => { n.classList.toggle("is-on", i <= now); n.classList.toggle("is-now", i === Math.max(0, now)); });
    if (at !== want || (moon !== mode && frame(mode, 0) >= 0)) wake();
  };
  const wake = () => { if (alive && near) raf ||= requestAnimationFrame(tick); };
  const scroll = () => { const r = el.getBoundingClientRect(); want = clamp(-r.top / Math.max(1, r.height - H)); wake(); };
  const watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) void load(), scroll(); }, { rootMargin: "120% 0px" });
  watch.observe(el);
  window.addEventListener("scroll", scroll, { signal, passive: true });
  window.addEventListener("resize", size, { signal });
  window.addEventListener("mode", () => { mode = isNight(); if (near) void load(), wake(); else moon = mode; }, { signal });
  size();
  return () => { alive = false; abort.abort(); watch.disconnect(); cancelAnimationFrame(raf); sets.forEach((s) => s.forEach((p) => p.forEach((b) => b?.close()))); };
}
