/**
 * The opening of the home page. While the visitor scrolls, the widest arch of the logo grows into the whole
 * screen and the film behind it runs: numbered pictures (public/opening) of a house whose slices come together.
 * Only transform, clip-path and a canvas change. The markup is in components/Home.tsx.
 */
type Info = { frames: { desktop: number; phone: number }; /** place of the arch, as shares of the width */ x: number; w: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** the lintel takes 56% of the screen; the arches start 7/62 below its top (components/Mark.tsx, globals.css) */
const ARCH = 0.56 * (55 / 62);
const KEEP = 8;

export function startOpening(el: HTMLElement, head: HTMLElement | null): () => void {
  const info = JSON.parse(el.dataset.opening!) as Info;
  const view = el.querySelector<HTMLElement>("[data-view]")!, door = el.querySelector<HTMLElement>("[data-door]")!, move = el.querySelector<HTMLElement>("[data-move]")!;
  const canvas = move.querySelector("canvas")!, pen = canvas.getContext("2d", { alpha: false })!;
  const phone = window.matchMedia("(max-width: 767px)").matches, count = phone ? info.frames.phone : info.frames.desktop;
  const abort = new AbortController(), files: Blob[] = [], open = new Map<number, ImageBitmap | null>();
  let want = 0, shown = -1, now = -1, raf = 0, last = 0, alive = true;

  const way = () => window.scrollY / Math.max(1, el.offsetHeight - window.innerHeight);

  function paint() {
    let best = -1;
    for (const [k, v] of open) if (v && (best < 0 || Math.abs(k - want) < Math.abs(best - want))) best = k;
    if (best < 0 || best === shown) return;
    shown = best;
    const m = open.get(best)!;
    if (canvas.width !== m.width) [canvas.width, canvas.height] = [m.width, m.height];
    pen.drawImage(m, 0, 0);
    view.classList.add("is-ready");
  }
  async function decode(i: number) {
    if (!files[i] || open.has(i)) return;
    open.set(i, null);
    const m = await createImageBitmap(files[i]).catch(() => null);
    if (!m || !alive) return void open.delete(i);
    open.set(i, m);
    paint();
    // only the pictures around the present place stay in memory
    for (const [k, v] of open) if (v && k !== shown && Math.abs(k - want) > KEEP) (v.close(), open.delete(k));
  }
  function ask() {
    let near = -1;
    for (let k = 0; k < count; k++) if (files[k] && (near < 0 || Math.abs(k - want) < Math.abs(near - want))) near = k;
    decode(near);
    for (const s of [1, 2, 3, -1, -2]) decode(want + s);
    paint();
  }

  function draw(p: number) {
    const W = view.clientWidth, H = view.clientHeight, q = clamp(p / 0.5), e = q * q * (3 - 2 * q), mix = (a: number, b: number) => a + (b - a) * e;
    const left = W * info.x, right = W * (1 - info.x - info.w), top = H * (1 - ARCH), round = (W * info.w) / 2;
    door.style.clipPath = `inset(${mix(top, 0)}px ${mix(right, 0)}px 0 ${mix(left, 0)}px round ${mix(round, 0)}px ${mix(round, 0)}px 0 0)`;
    // inside the small arch the whole house is visible, a little reduced
    const s = phone ? 0.6 : 0.66, x = (left + W - right) / 2 - W / 2, y = (top + H) / 2 - H / 2 + (phone ? -0.02 : 0.03) * H * s;
    move.style.transform = `translate(${mix(x, 0)}px,${mix(y, 0)}px) scale(${mix(s, 1)})`;
    head?.classList.toggle("is-over", e > 0.93 && window.scrollY < el.offsetHeight - head.offsetHeight);
    const i = Math.round(clamp((p - 0.3) / 0.6) * (count - 1));
    if (i !== want) (want = i), ask();
  }
  function tick(t: number) {
    const to = clamp(way(), 0, 1.5);
    now = now < 0 ? to : now + (to - now) * (1 - Math.exp(-Math.min(50, t - last) / 70));
    last = t;
    if (Math.abs(to - now) < 0.0005) now = to;
    draw(now);
    raf = now === to ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf) (last = performance.now()), (raf = requestAnimationFrame(tick));
  };
  const resize = () => draw(clamp(way(), 0, 1.5));
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", resize);
  resize();
  now = clamp(way(), 0, 1.5);

  // every eighth picture first, so that a quick scroll already has something to show
  const queue: number[] = [];
  for (const step of [8, 4, 2, 1]) for (const i of [...Array(count).keys()]) if ((i % step === 0 || i === count - 1) && !queue.includes(i)) queue.push(i);
  const load = async () => {
    while (alive && queue.length) {
      const i = queue.shift()!;
      try {
        const r = await fetch(`/opening/${phone ? "t" : "d"}${String(i).padStart(3, "0")}.webp`, { signal: abort.signal });
        if (r.ok) (files[i] = await r.blob()), Math.abs(i - want) < 4 && ask();
      } catch {} // a missing picture is skipped, its neighbour is shown
    }
  };
  const begin = () => { for (let k = 0; k < 6; k++) load(); };
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { once: true });

  return () => {
    alive = false;
    abort.abort();
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", resize);
    window.removeEventListener("load", begin);
    open.forEach((m) => m?.close());
  };
}
