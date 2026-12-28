/**
 * A house goes up in three steps: ground floor, upper floor, roof; three clear pictures from the same camera, one on the other.
 * It is built once when it comes into view; the steps beside it are buttons and lead to that stage of the work.
 * Pictures: public/koleksiyon/kat/<floor>-<frame>.webp by day, public/koleksiyon/kat-ay by night; phones take the "-small" ones.
 */
import { Frames } from "./frames";

type Set = { frames: number; ratio: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => { const t = clamp(v); return 1 - (1 - t) ** 3; };

export function startBuild(el: HTMLElement): () => void {
  const { frames, ratio }: Set = JSON.parse(el.dataset.build!), canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!, box = canvas.parentElement!;
  const steps = [...el.querySelectorAll<HTMLButtonElement>("[data-step]")], stop = new AbortController(), { signal } = stop;
  const phone = window.matchMedia("(max-width: 767px)").matches, every = phone ? 2 : 1;
  let W = 0, H = 0, at = 0, goal = 0, raf = 0, last = 0, near = false, begun = false;
  const store = new Frames(() => wake(), signal);
  const url = (k: number, f: number) => `/koleksiyon/kat${document.documentElement.dataset.mode === "day" ? "" : "-ay"}/${k}-${String(f).padStart(2, "0")}${phone ? "-small" : ""}.webp`;
  const whole = (f: number) => [0, 1, 2].map((k) => store.get(url(k, f)));

  const draw = () => {
    const turn = Math.round((at / 2) * (frames - 1) / every) * every, list: string[] = [];
    for (let d = 0; d <= 3; d++) for (const f of d ? [turn + d * every, turn - d * every] : [turn]) if (f >= 0 && f < frames) for (const k of [0, 1, 2]) list.push(url(k, f));
    store.need(list);
    let pics: (ImageBitmap | null)[] | null = null;
    for (let d = 0; d <= 3 && !pics; d++) for (const f of [turn - d * every, turn + d * every]) if (!pics && f >= 0 && f < frames) { const p = whole(f); if (p.every(Boolean)) pics = p; }
    if (!pics) return false;
    pen.clearRect(0, 0, W, H);
    const w = Math.min(W * 1.02, H * 1.3), h = w / ratio, x = (W - w) / 2, y = (H - h) / 2 + h * 0.02, night = document.documentElement.dataset.mode !== "day", dark = night ? "2,3,7" : "70,50,32";
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, w * 0.52);
    g.addColorStop(0, `rgba(${dark},${night ? 0.8 : 0.4})`); g.addColorStop(0.7, `rgba(${dark},${night ? 0.5 : 0.2})`); g.addColorStop(1, `rgba(${dark},0)`);
    pen.save(); pen.translate(x + w / 2, y + w * 0.47); pen.scale(1, 0.42); pen.fillStyle = g; pen.fillRect(-w, -w, 2 * w, 2 * w); pen.restore();
    pics.forEach((p, k) => {
      const here = k ? clamp(at - k + 1) : 1; // the upper floor comes with step 1, the roof with step 2
      if (!here) return;
      pen.globalAlpha = clamp(here * 2.6); pen.drawImage(p!, x, y - (1 - ease(here)) * w * 0.2, w, h);
    });
    pen.globalAlpha = 1;
    return true;
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    const next = at + clamp(goal - at, -dt * 0.62, dt * 0.62), was = at;
    at = next;
    if (!draw()) { at = was; return; } // the pictures are on their way
    el.classList.add("is-ready");
    const now = Math.min(2, Math.floor(at + 0.35));
    steps.forEach((s, i) => s.setAttribute("aria-pressed", String(i === now)));
    if (at !== goal) wake();
  };
  const wake = () => { if (near) raf ||= requestAnimationFrame(tick); };
  const size = () => { const dpr = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5); W = box.clientWidth; H = box.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.imageSmoothingQuality = "high"; wake(); };
  steps.forEach((s, i) => s.addEventListener("click", () => { begun = true; goal = i; wake(); }, { signal }));
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); else store.drop(); }, { rootMargin: "50% 0px" });
  const here = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; here.disconnect(); if (!begun) (begun = true), (goal = 2), wake(); }, { threshold: 0.6 });
  see.observe(el); here.observe(box);
  window.addEventListener("resize", size, { signal });
  window.addEventListener("mode", wake, { signal });
  size();
  return () => { near = false; stop.abort(); see.disconnect(); here.disconnect(); cancelAnimationFrame(raf); store.end(); };
}
