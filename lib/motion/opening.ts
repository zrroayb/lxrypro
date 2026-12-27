/**
 * The opening of the home page: one take, as numbered pictures (public/opening) on a canvas, driven by the scroll position.
 * The slices of the house join, the camera walks into the living room and stops in front of a picture on the wall. From there
 * the picture itself, a normal part of the page, opens to the full screen. The camera rests while there is text to read.
 * Markup: components/Home.tsx. Frame counts: site.config.ts, home.film.
 */
type Film = { frames: number; join: number; hold: number; picture: [number, number] };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
/** scroll shares: joined, start walking, in the living room, go on, in front of the picture, picture open */
const AT = { joined: 0.16, leave: 0.25, room: 0.58, go: 0.7, picture: 0.85, open: 0.96 };
/** scroll shares in which each text stands on the resting picture */
/** width / height of public/home/*.webp */
const PIC = 1.62 / 1.12;
const LINES = [[0.155, 0.27], [0.57, 0.72]];
/** decoded pictures kept on each side of the present place: 1600 x 930 takes about 6 MB each */
const KEEP = 12;

export function startOpening(el: HTMLElement): () => void {
  const phone = window.matchMedia("(max-width: 767px)").matches;
  const film = (JSON.parse(el.dataset.opening!) as Record<"desktop" | "phone", Film>)[phone ? "phone" : "desktop"], last = film.frames - 1;
  const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const view = q<HTMLElement>("[data-view]"), title = q<HTMLElement>("[data-title]"), picture = q<HTMLElement>("[data-picture]");
  const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")], canvas = q<HTMLCanvasElement>("canvas"), pen = canvas.getContext("2d", { alpha: false })!;
  const abort = new AbortController(), files: Blob[] = [], open = new Map<number, ImageBitmap | null>();
  let to = 0, at = 0, calm = 0, drawn = "", now = -1, raf = 0, time = 0, alive = true, ratio = phone ? 720 / 1480 : 1600 / 930;

  /** during the last screen of its height the next project slides over the resting picture (app/globals.css, .walk) */
  const size = () => Math.max(1, el.offsetHeight - 2 * window.innerHeight);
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
    if (canvas.width !== m.width) ([canvas.width, canvas.height] = [m.width, m.height]), (ratio = m.width / m.height);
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
    const ahead = to >= now ? 1 : -1;
    for (let s = 2; s <= 8; s++) decode(f + s * ahead);
    decode(f - ahead);
  }

  const part = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
  function draw(p: number) {
    const { join, hold } = film;
    at = p < AT.leave ? part(p, 0, AT.joined) * (join - 1)
      : p < AT.go ? join - 1 + ease(part(p, AT.leave, AT.room)) * (hold - join + 1)
      : hold + ease(part(p, AT.go, AT.picture)) * (last - hold);
    // at rest the nearest picture stands alone, never two on top of each other
    at += (Math.round(at) - at) * calm;
    ask();
    paint();
    title.style.opacity = String(1 - part(p, 0.05, 0.13));
    lines.forEach((x, i) => x.classList.toggle("is-on", p >= LINES[i][0] && p < LINES[i][1]));

    // the frames sit a little to the right at first and come to the middle for the picture on the wall
    const w = view.clientWidth, h = view.clientHeight, wide = Math.max(w, h * ratio), side = 60 - 10 * part(p, AT.leave, AT.room), up = 60 - 10 * part(p, AT.leave, AT.room);
    canvas.style.objectPosition = `${side}% ${up}%`;
    const k = ease(part(p, AT.picture, AT.open)), pw = wide * film.picture[0], ph = (wide / ratio) * film.picture[1];
    const shown = p >= AT.picture - 0.004;
    picture.style.visibility = shown ? "visible" : "hidden";
    if (shown) {
      const pick = (a: number, b: number) => a + (b - a) * k, cw = pick(pw, w), ch = pick(ph, h);
      // clip and scale only: nothing is laid out or painted again while it opens
      picture.style.clipPath = k < 1 ? `inset(${(h - ch) / 2}px ${(w - cw) / 2}px)` : "none";
      picture.style.setProperty("--zoom", String(Math.max(cw / PIC, ch) / Math.max(w / PIC, h)));
      picture.style.opacity = String(part(p, AT.picture - 0.004, AT.picture));
      // on the wall it hangs in lamplight; opening, it gets its own light back
      const lamp = 1 - Math.min(1, k * 1.4);
      picture.style.setProperty("--lamp", String(lamp));
      canvas.style.transform = `scale(${Math.max(cw / pw, 1)})`;
    } else canvas.style.transform = "";
    picture.classList.toggle("is-open", k > 0.9);
  }
  function tick(t: number) {
    to = way();
    now = now < 0 ? to : now + (to - now) * (1 - Math.exp(-Math.min(50, t - time) / 55));
    time = t;
    if (Math.abs(to - now) < 0.0002) now = to;
    calm = now === to ? Math.min(1, calm + 0.05) : Math.max(0, calm - 0.2);
    draw(now);
    raf = calm === 1 ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf) (time = performance.now()), (raf = requestAnimationFrame(tick));
  };
  const o = { signal: abort.signal };
  window.addEventListener("scroll", wake, { ...o, passive: true });
  window.addEventListener("resize", () => draw(now), o);
  now = way();
  calm = 1;
  draw(now);

  // every eighth picture first, so that a quick scroll already has something to show
  const queue: number[] = [];
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i <= last; i++) if ((i % step === 0 || i === last) && !queue.includes(i)) queue.push(i);
  const load = async () => {
    while (alive && queue.length) {
      const i = queue.shift()!;
      try {
        const r = await fetch(`/opening/${phone ? "t" : "d"}${String(i).padStart(3, "0")}.webp`, o);
        if (r.ok) (files[i] = await r.blob()), Math.abs(i - at) < 17 && ask();
      } catch {} // a missing picture is skipped, its neighbours are shown
    }
  };
  const begin = () => { for (let k = 0; k < 8; k++) load(); };
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { ...o, once: true });

  return () => {
    alive = false;
    abort.abort();
    cancelAnimationFrame(raf);
    open.forEach((m) => m?.close());
  };
}
