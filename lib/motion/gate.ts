/**
 * The arches of the logo as a real wall: scrolling walks through the widest one, out to the view behind it.
 * Frames with clear openings: public/koleksiyon/kemer by day, kemer-aksam in the evening, kemer-ay at night; upright screens
 * take them from <name>-dik (scripts/marka/revak.py). The view is an ordinary picture of the page behind the canvas.
 * Between two frames the wall is scaled the way the camera would see it, so the walk has no steps.
 */
import { Frames } from "./frames";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** the walk begins and ends here; before it the title stands still, after it the text on the view does */
const FROM = 0.08, TO = 0.74;
/** every second frame is drawn, the rest is filled in */
const STEP = 2;

export function startGate(el: HTMLElement): () => void {
  const { frames } = JSON.parse(el.dataset.gate!) as { frames: number }, view = el.querySelector<HTMLElement>("[data-gate-view]")!, sight = el.querySelector<HTMLElement>("[data-sight]")!;
  const canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!, stop = new AbortController(), { signal } = stop;
  let W = 0, H = 0, tall = false, at = 0, want = 0, raf = 0, last = 0, near = false, ready = false;
  const store = new Frames(() => { ready = true; wake(); }, signal);
  const hour = () => document.documentElement.dataset.hour, light = () => (hour() === "night" ? "-ay" : hour() === "evening" ? "-aksam" : "");
  const url = (i: number) => `/koleksiyon/kemer${light()}${tall ? "-dik" : ""}/${String(i).padStart(2, "0")}.webp`;

  /** the camera of scripts/marka/revak.py: distance to the wall, place, horizon */
  const camera = (q: number) => {
    const span = 5.58, door = 4.65, half = tall ? 0.42 : Math.tan(Math.PI / 6), far = tall ? 3.48 / 0.92 / (2 * half) : span / 0.62 / (2 * half);
    const d = (far + 1.2) * Math.exp(-Math.log((far + 1.2) / 2) * q) - 1.2, r = Math.max(0, (d - 0.8) / (far - 0.8)), from = tall ? door - 1.05 : span / 2;
    return { d, r, half, x: door + (from - door) * r ** 1.7, y: 0.5 + ((tall ? 0.6 : 0.615) - 0.5) * r };
  };
  const plan = (f: number) => {
    const list = [f];
    for (let i = 1; i <= 4; i++) for (const k of [f + i * STEP, f - i * STEP]) if (k >= 0 && k < frames) list.push(k);
    store.need(list.map(url));
  };
  const draw = (q: number) => {
    const now = Math.floor((q * (frames - 1)) / STEP + 0.001) * STEP, me = camera(q);
    plan(now);
    // a frame from a little further back is only ever enlarged, so its edges never show
    let pic: ImageBitmap | null = null, f = now;
    for (let i = 0; i <= 4 && !pic; i++) for (const k of [now - i * STEP, now + i * STEP]) if (!pic && k >= 0 && k < frames && (pic = store.get(url(k)))) f = k;
    if (!pic && q < 0.97) return; // keep what is there until the frame has come
    pen.clearRect(0, 0, W, H);
    const s = 1 - (tall ? 0 : 0.26) * me.r ** 2.6, down = (tall ? 0.2 : 0.27) * me.r ** 2.6;
    sight.style.transform = `translate3d(0,${(down * H).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    if (!pic || q > 0.995) return;
    const k = Math.max(W / pic.width, H / pic.height), w = pic.width * k, h = pic.height * k, x0 = (W - w) / 2, y0 = (H - h) / 2;
    const it = camera(f / (frames - 1)), F = w / 2 / me.half, near = Math.max(0.3, me.d), zoom = Math.max(0.3, it.d) / near;
    // the frame's own middle and horizon move to where the camera has them now
    const cx = W / 2 + ((it.x - me.x) * F) / near, cy = y0 + me.y * h;
    pen.drawImage(pic, cx - (W / 2 - x0) * zoom, cy - it.y * h * zoom, w * zoom, h * zoom);
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    at += (want - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(want - at) < 0.0003) at = want;
    draw(clamp((at - FROM) / (TO - FROM)));
    if (ready) el.classList.add("is-ready");
    el.classList.toggle("is-on-way", at > FROM + 0.03);
    el.classList.toggle("is-through", at > TO - 0.03);
    el.dataset.dark = at > 0.6 ? "" : "plain"; // the header is light over the view
    if (at !== want) wake();
  };
  const wake = () => { if (near) raf ||= requestAnimationFrame(tick); };
  const scroll = () => { if (!near) return; want = clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - H)); wake(); };
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = view.clientWidth; H = view.clientHeight; tall = W / H < 0.95;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0); scroll(); wake();
  };
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) at = want = clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - H)), wake(); else store.drop(); }, { rootMargin: "70% 0px" });
  see.observe(el);
  window.addEventListener("scroll", scroll, { signal, passive: true });
  window.addEventListener("resize", size, { signal });
  window.addEventListener("mode", wake, { signal });
  size();
  return () => { near = false; stop.abort(); see.disconnect(); cancelAnimationFrame(raf); store.end(); };
}
