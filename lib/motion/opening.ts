/**
 * The opening of the home page: numbered pictures (public/opening) on a canvas, driven by the scroll position.
 * First the slices of the house come together, then the sun crosses the sky. Neighbouring pictures are blended,
 * so few of them are enough. Dragging the sun moves the page. The markup is in components/Home.tsx.
 */
type Info = { frames: number; join: number; dawn: number; from: number; to: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** scroll share in which the slices come together */
const JOIN = 0.28;
/** scroll shares in which each line of text stands on the picture */
const LINES = [[0.44, 0.62], [0.7, 0.85], [0.93, 2]];
const KEEP = 7;

export function startOpening(el: HTMLElement): () => void {
  const info = JSON.parse(el.dataset.opening!) as Info, last = info.frames - 1;
  const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const view = q<HTMLElement>("[data-view]"), title = q<HTMLElement>("[data-title]"), hint = q<HTMLElement>("[data-hint]"), sun = q<HTMLInputElement>("[data-sun]"), hour = q<HTMLElement>("[data-hour]");
  const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")], canvas = q<HTMLCanvasElement>("canvas"), pen = canvas.getContext("2d", { alpha: false })!;
  const phone = window.matchMedia("(max-width: 767px)").matches;
  const abort = new AbortController(), files: Blob[] = [], open = new Map<number, ImageBitmap | null>();
  let at = 0, drawn = "", now = -1, raf = 0, time = 0, alive = true;

  const size = () => Math.max(1, el.offsetHeight - window.innerHeight);
  const way = () => clamp((window.scrollY - el.offsetTop) / size());

  const nearest = (has: (k: number) => unknown, from: number, step: number) => {
    for (let k = from; k >= 0 && k <= last; k += step) if (has(k)) return k;
    return -1;
  };
  function paint() {
    const has = (k: number) => open.get(k);
    let a = nearest(has, Math.floor(at), -1), b = nearest(has, Math.floor(at) + 1, 1);
    if (a < 0) a = b;
    if (b < 0) b = a;
    if (a < 0) return;
    const mix = a === b ? 0 : clamp((at - a) / (b - a)), key = `${a} ${b} ${mix.toFixed(2)}`;
    if (key === drawn) return;
    drawn = key;
    const m = open.get(a)!;
    if (canvas.width !== m.width) [canvas.width, canvas.height] = [m.width, m.height];
    pen.globalAlpha = 1;
    pen.drawImage(m, 0, 0);
    if (mix > 0.01) (pen.globalAlpha = mix), pen.drawImage(open.get(b)!, 0, 0);
    view.classList.add("is-ready");
  }
  async function decode(k: number) {
    if (k < 0 || !files[k] || open.has(k)) return;
    open.set(k, null);
    const m = await createImageBitmap(files[k]).catch(() => null);
    if (!m || !alive) return void open.delete(k);
    open.set(k, m);
    // only the pictures around the present place stay in memory
    for (const [n, v] of open) if (v && Math.abs(n - at) > KEEP && open.size > 4 && n !== k) (v.close(), open.delete(n));
    drawn = "";
    paint();
  }
  function ask() {
    const f = Math.floor(at), has = (k: number) => files[k];
    decode(nearest(has, f, -1));
    decode(nearest(has, f + 1, 1));
    for (const s of [2, 3, -1]) decode(f + s);
  }

  function draw(p: number) {
    at = p < JOIN ? (p / JOIN) * (info.join - 1) : info.join - 1 + ((p - JOIN) / (1 - JOIN)) * (last - info.join + 1);
    ask();
    paint();
    title.style.opacity = String(1 - clamp((p - 0.1) / 0.14));
    hint.style.opacity = String(1 - clamp((p - 0.02) / 0.06));
    lines.forEach((x, i) => x.classList.toggle("is-on", p >= LINES[i][0] && p < LINES[i][1]));
    const t = p < JOIN ? info.dawn + (p / JOIN) * (info.from - info.dawn) : info.from + ((p - JOIN) / (1 - JOIN)) * (info.to - info.from), m = Math.round((t * 60) / 5) * 5;
    hour.textContent = `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`;
    sun.style.setProperty("--p", String(p));
    if (document.activeElement !== sun || !held) sun.value = String(Math.round(p * 1000));
  }
  function tick(t: number) {
    const to = way();
    now = now < 0 ? to : now + (to - now) * (1 - Math.exp(-Math.min(50, t - time) / 80));
    time = t;
    if (Math.abs(to - now) < 0.0004) now = to;
    draw(now);
    raf = now === to ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf) (time = performance.now()), (raf = requestAnimationFrame(tick));
  };
  let held = false;
  const drag = () => window.scrollTo({ top: el.offsetTop + (Number(sun.value) / 1000) * size(), behavior: "instant" });
  const o = { signal: abort.signal };
  sun.addEventListener("pointerdown", () => (held = true), o);
  window.addEventListener("pointerup", () => (held = false), o);
  sun.addEventListener("input", drag, o);
  window.addEventListener("scroll", wake, { ...o, passive: true });
  window.addEventListener("resize", wake, o);
  now = way();
  draw(now);

  // every eighth picture first, so that a quick scroll already has something to show
  const queue: number[] = [];
  for (const step of [8, 4, 2, 1]) for (let i = 0; i <= last; i++) if ((i % step === 0 || i === last) && !queue.includes(i)) queue.push(i);
  const load = async () => {
    while (alive && queue.length) {
      const i = queue.shift()!;
      try {
        const r = await fetch(`/opening/${phone ? "t" : "d"}${String(i).padStart(3, "0")}.webp`, o);
        if (r.ok) (files[i] = await r.blob()), Math.abs(i - at) < 9 && ask();
      } catch {} // a missing picture is skipped, its neighbours are shown
    }
  };
  const begin = () => { for (let k = 0; k < 5; k++) load(); };
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { ...o, once: true });

  return () => {
    alive = false;
    abort.abort();
    cancelAnimationFrame(raf);
    open.forEach((m) => m?.close());
  };
}
