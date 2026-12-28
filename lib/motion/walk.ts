/**
 * The opening of a project page starts to walk: from the cover picture over the terrace, through the door, into the living room.
 * Scrolling leads the way; the button walks by itself. The first and the last view are the sharp project pictures.
 * Frames: public/koleksiyon/<name>/<frame>.webp by day, <name>-ay by night; upright phones take every second frame, cropped, from <name>-dar and <name>-dar-ay.
 * All frames are fetched as files, only the ones around the present place are kept decoded.
 */
type Set = { name: string; frames: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** the walk is over here; the rest of the way the room stands still and the text can be read */
const END = 0.84;

export function startWalk(el: HTMLElement, go: (y: number, seconds: number) => void): () => void {
  const { name, frames }: Set = JSON.parse(el.dataset.walk!), canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d", { alpha: false })!;
  const view = canvas.parentElement!, last = el.querySelector<HTMLElement>("[data-walk-end]")!, stop = new AbortController(), { signal } = stop;
  const narrow = window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches, step = narrow ? 2 : 1, count = Math.floor((frames - 1) / step) + 1, around = narrow ? 5 : 7;
  const files: (Blob | undefined)[][] = [[], []], open: Map<number, ImageBitmap | null>[] = [new Map(), new Map()], asked = [false, false];
  const isNight = () => +(document.documentElement.dataset.hour === "night");
  let mode = isNight(), W = 0, H = 0, at = 0, want = 0, raf = 0, time = 0, near = false, alive = true, shown: ImageBitmap | null = null;

  const load = async (q: number) => {
    if (asked[q]) return;
    asked[q] = true;
    // every eighth frame first, then the gaps
    const order: number[] = [];
    for (const s of [8, 4, 2, 1]) for (let i = 0; i < count; i += s) if (!order.includes(i)) order.push(i);
    const work = async () => {
      for (let i = order.shift(); i !== undefined && alive; i = order.shift()) {
        try {
          const r = await fetch(`/koleksiyon/${name}${narrow ? "-dar" : ""}${q ? "-ay" : ""}/${String(i * step).padStart(2, "0")}.webp`, { signal });
          if (r.ok) (files[q][i] = await r.blob()), wake();
        } catch {}
      }
    };
    await Promise.all([work(), work(), work(), work()]);
  };
  /** decode what lies around, let go of what lies far away */
  const keep = (q: number, f: number) => {
    const set = open[q];
    for (const [i, b] of set) if (Math.abs(i - f) > around + 2 && i % 16 && b && b !== shown) b.close(), set.delete(i);
    for (let d = 0; d <= around; d++) for (const i of [f + d, f - d]) {
      const file = files[q][i];
      if (!file || set.has(i)) continue;
      set.set(i, null);
      createImageBitmap(file).then((b) => { if (alive && set.has(i)) set.set(i, b), wake(); else b.close(); }, () => {});
    }
  };
  const pick = (q: number, f: number) => { for (let d = 0; d < count; d++) { const b = open[q].get(f - d) ?? open[q].get(f + d); if (b) return b; } return null; };
  const draw = (b: ImageBitmap) => {
    if (b === shown) return;
    shown = b;
    const k = Math.max(W / b.width, H / b.height), w = b.width * k, h = b.height * k;
    pen.drawImage(b, (W - w) / 2, (H - h) * 0.55, w, h); // like object-fit: cover and object-position of the cover picture
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - time) / 1000 || 0.016); time = t;
    at += (want - at) * (1 - Math.exp(-dt * 8));
    if (Math.abs(want - at) < 0.0005) at = want;
    const f = Math.round(at * (count - 1));
    keep(mode, f);
    const b = pick(mode, f);
    if (b) draw(b);
    canvas.style.opacity = b ? String(clamp(at * 60)) : "0";
    last.style.opacity = String(clamp((at - 0.985) / 0.015));
    el.classList.toggle("is-walking", at > 0.012);
    el.classList.toggle("is-in", at > 0.985);
    if (at !== want) wake();
  };
  const wake = () => { if (alive && near) raf ||= requestAnimationFrame(tick); };
  const way = () => el.offsetHeight - view.offsetHeight;
  const scroll = () => { want = clamp(-el.getBoundingClientRect().top / Math.max(1, way() * END)); wake(); };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1.75 : 1);
    W = canvas.width = Math.round(view.clientWidth * dpr); H = canvas.height = Math.round(view.clientHeight * dpr);
    pen.imageSmoothingQuality = "high"; shown = null; scroll();
  };
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) scroll(); else open.forEach((s) => { s.forEach((b) => { if (b !== shown) b?.close(); }); s.clear(); }), shown?.close(), (shown = null); });
  see.observe(el);
  // the page itself comes first: frames are fetched once it has loaded
  const begin = () => void load(mode);
  if (document.readyState === "complete") begin(); else window.addEventListener("load", begin, { signal, once: true });
  window.addEventListener("scroll", scroll, { signal, passive: true });
  window.addEventListener("resize", size, { signal });
  window.addEventListener("mode", () => {
    mode = isNight(); shown = null; void load(mode); wake();
    open[1 - mode].forEach((b) => b?.close()); open[1 - mode].clear();
  }, { signal });
  el.querySelector("[data-walk-go]")?.addEventListener("click", () => go(el.getBoundingClientRect().top + window.scrollY + way() * (END + 0.06), 11), { signal });
  size();
  return () => { alive = false; stop.abort(); see.disconnect(); cancelAnimationFrame(raf); open.forEach((s) => s.forEach((b) => b?.close())); };
}
