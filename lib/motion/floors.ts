/**
 * The house that opens: ground floor, upper floor and roof are three transparent pictures from the same camera.
 * Scrolling lifts the roof, then the upper floor, and turns the house a little on the way.
 * Pictures: public/koleksiyon/kat/<floor>-<frame>.webp, phones take every second frame in the "-small" size.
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
  const pics: (ImageBitmap | undefined)[][] = [[], [], []];
  let W = 0, H = 0, at = 0, want = 0, raf = 0, last = 0, alive = true, near = false, begun = false;

  const load = async () => {
    // the first view, then the end, then everything between
    const all = Array.from({ length: Math.ceil(set.frames / every) }, (_, i) => i * every), order = [...new globalThis.Set([all[0], all[all.length - 1], ...all])];
    const jobs = order.flatMap((f) => [0, 1, 2].map((k) => [k, f]));
    const work = async () => {
      for (let j = jobs.shift(); j && alive; j = jobs.shift()) {
        const [k, f] = j;
        try {
          const b = await createImageBitmap(await (await fetch(`/koleksiyon/kat/${k}-${String(f).padStart(2, "0")}${phone ? "-small" : ""}.webp`, { signal })).blob());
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
  const frame = (f: number) => {
    let best = -1;
    for (let i = 0; i < set.frames; i++) if (pics[0][i] && pics[1][i] && pics[2][i] && (best < 0 || Math.abs(i - f) < Math.abs(best - f))) best = i;
    return best;
  };
  const draw = () => {
    const f = frame(at * (set.frames - 1));
    pen.clearRect(0, 0, W, H);
    if (f < 0) return;
    el.classList.add("is-ready");
    const w = phone ? Math.min(W * 1.06, H * 0.62) : Math.min(W * 0.64, H * 1.12), open = ease((at - UP[2][0]) / (UP[1][1] - UP[2][0]));
    const x = phone ? W / 2 - w / 2 : W * 0.655 - w / 2, y = H * (phone ? 0.42 : 0.5) - (0.41 - 0.165 * open) * w;
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, w * 0.56);
    g.addColorStop(0, "rgba(8,5,4,.8)"); g.addColorStop(0.7, "rgba(8,5,4,.5)"); g.addColorStop(1, "rgba(8,5,4,0)");
    pen.save(); pen.translate(x + w / 2, y + w * 0.47); pen.scale(1, 0.42); pen.fillStyle = g; pen.fillRect(-w, -w, 2 * w, 2 * w); pen.restore();
    for (let k = 0; k < 3; k++) pen.drawImage(pics[k][f]!, x, y - set.lift[k] * w * ease((at - UP[k][0]) / (UP[k][1] - UP[k][0] || 1)), w, w / set.ratio);
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    at += (want - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(want - at) < 0.0004) at = want;
    draw();
    const now = TEXT.filter((q) => at >= q).length - 1;
    notes.forEach((n, i) => { n.classList.toggle("is-on", i <= now); n.classList.toggle("is-now", i === Math.max(0, now)); });
    if (at !== want) wake();
  };
  const wake = () => { if (alive && near) raf ||= requestAnimationFrame(tick); };
  const scroll = () => { const r = el.getBoundingClientRect(); want = clamp(-r.top / Math.max(1, r.height - H)); wake(); };
  const watch = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !begun) (begun = true), void load(); if (near) scroll(); }, { rootMargin: "120% 0px" });
  watch.observe(el);
  window.addEventListener("scroll", scroll, { signal, passive: true });
  window.addEventListener("resize", size, { signal });
  size();
  return () => { alive = false; abort.abort(); watch.disconnect(); cancelAnimationFrame(raf); pics.forEach((p) => p.forEach((b) => b?.close())); };
}
