/**
 * The model on a project page: it turns a little as the page passes by, and the visitor can take hold of it and turn it.
 * The pictures are the ones of the showroom, <slug>/00.webp … by day and <slug>-ay/00.webp … by night.
 */
import { startHint } from "./hint";

type Set = { slug: string; frames: number; rest: number };
export function startTurn(el: HTMLElement): () => void {
  const { slug, frames, rest } = JSON.parse(el.dataset.turn!) as Set, canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!;
  const stop = new AbortController(), { signal } = stop, step = window.matchMedia("(max-width: 767px)").matches ? 2 : 1;
  const sets: (ImageBitmap | undefined)[][] = [[], []], asked = [false, false];
  const isNight = () => (document.documentElement.dataset.mode === "day" ? 0 : 1), clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  let raf = 0, near = false, hand = 0, nod = 0, at = rest, moon = isNight(), alive = true, last = 0, hold: { x: number; from: number } | null = null;

  const load = async (night: number) => {
    if (asked[night]) return;
    asked[night] = true;
    // the resting picture first, then outwards from it, a few at a time
    const order = Array.from({ length: frames }, (_, i) => i).filter((i) => (i - rest) % step === 0).sort((a, b) => Math.abs(a - rest) - Math.abs(b - rest));
    const one = async () => {
      for (let i = order.shift(); i !== undefined && alive; i = order.shift()) {
        try {
          const r = await fetch(`/koleksiyon/${slug}${night ? "-ay" : ""}/${String(i).padStart(2, "0")}.webp`, { signal });
          if (r.ok) sets[night][i] = await createImageBitmap(await r.blob());
        } catch { return; }
        wake();
      }
    };
    await Promise.all([one(), one(), one(), one()]);
  };
  const pick = (night: number, f: number) => { for (let d = 0; d < frames; d++) { const b = sets[night][f - d] ?? sets[night][f + d]; if (b) return b; } };
  const draw = () => {
    const f = Math.round(at), day = moon < 1 ? pick(0, f) : undefined, night = moon > 0 ? pick(1, f) : undefined;
    if (!day && !night) return;
    pen.globalAlpha = 1;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (day) pen.drawImage(day, 0, 0, canvas.width, canvas.height);
    if (night) { pen.globalAlpha = day ? moon : 1; pen.drawImage(night, 0, 0, canvas.width, canvas.height); }
    el.classList.add("is-lit");
    hint.ready();
  };
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016), mode = isNight();
    last = t;
    const r = el.getBoundingClientRect(), pass = clamp((window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight, -0.8, 0.8);
    const goal = clamp(rest + pass * 16 + hand + nod * 7, 0, frames - 1);
    at += (goal - at) * (1 - Math.exp(-9 * dt));
    if (Math.abs(goal - at) < 0.02) at = goal;
    if (pick(mode, rest)) moon += clamp(mode - moon, -dt / 0.9, dt / 0.9);
    draw();
    if (at !== goal || (moon !== mode && pick(mode, rest))) wake();
  };
  const wake = () => { if (alive && near && !raf) raf = requestAnimationFrame(tick); };

  const hint = startHint(el, (v) => { nod = v; wake(); });
  canvas.addEventListener("pointerdown", (e) => { if (e.button) return; hint.done(); hold = { x: e.clientX, from: hand }; canvas.setPointerCapture(e.pointerId); }, { signal });
  canvas.addEventListener("pointermove", (e) => { if (!hold) return; hand = clamp(hold.from + (e.clientX - hold.x) / (canvas.clientWidth * 0.018), -frames, frames); wake(); }, { signal });
  for (const n of ["pointerup", "pointercancel"] as const) canvas.addEventListener(n, () => { hold = null; }, { signal });
  canvas.addEventListener("keydown", (e) => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault(); hint.done(); hand = clamp(hand + k * 3, -frames, frames); wake();
  }, { signal });
  window.addEventListener("scroll", wake, { signal, passive: true });
  window.addEventListener("mode", () => { if (near) { void load(isNight()); wake(); } }, { signal });
  const size = () => { const w = Math.min(1000, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio))); canvas.width = w; canvas.height = Math.round(w * 0.7); draw(); };
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) { void load(isNight()); wake(); } }, { rootMargin: "60% 0px" });
  see.observe(el);
  window.addEventListener("resize", size, { signal });
  size();
  return () => { alive = false; hint.stop(); stop.abort(); see.disconnect(); cancelAnimationFrame(raf); sets.flat().forEach((b) => b?.close()); };
}
