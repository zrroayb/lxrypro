/**
 * The model on a project page: it turns a little as the page passes by, and the visitor can take hold of it and turn it, by the model or by the knob under it: the ends of its slot are the ends of the turn.
 * The pictures are the ones of the showroom, <slug>/00.webp … by day and <slug>-ay/00.webp … by night.
 */
import { Frames } from "./frames";
import { REACH, startHint, startKnob } from "./hint";

type Set = { slug: string; frames: number; rest: number; sheet: [number, number] };
export function startTurn(el: HTMLElement): () => void {
  const { slug, frames, rest, sheet } = JSON.parse(el.dataset.turn!) as Set, canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!;
  const stop = new AbortController(), { signal } = stop, step = window.matchMedia("(max-width: 767px)").matches ? 2 : 1;
  const store = new Frames(() => wake(), signal), url = (night: number, i: number) => `/koleksiyon/${slug}${night ? "-ay" : ""}/${String(i).padStart(2, "0")}.webp`;
  const isNight = () => (document.documentElement.dataset.mode === "day" ? 0 : 1), clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  let raf = 0, near = false, hand = 0, nod = 0, at = rest, moon = isNight(), alive = true, last = 0, hold: { x: number; from: number } | null = null, pass = 0, held = false;
  const knob = el.querySelector<HTMLElement>(".slot")!, sheets: (HTMLImageElement | undefined)[] = [], ready = [false, false];
  /** the whole turn in one small file: shown wherever the sharp frame is still on its way, so that the model never waits for the hand */
  const ahead = (night: number) => {
    if (sheets[night]) return;
    const i = (sheets[night] = new Image());
    i.fetchPriority = "high";
    i.src = `/koleksiyon/${slug}-${night ? "gece" : "gun"}${step > 1 ? "-small" : ""}.webp`;
    const go = () => { ready[night] = true; store.warm([url(night, rest), ...list]); wake(); }; // the sharp frames wait for it on a slow line
    const list: string[] = [];
    for (let k = step; k < frames; k += step) for (const f of [rest + k, rest - k]) if (f >= 0 && f < frames) list.push(url(night, f));
    i.decode().then(go, go);
  };

  /** the frames around the present one, in the present light; the other light stays only while it fades */
  const plan = () => {
    const f = rest + Math.round((Math.round(at) - rest) / step) * step, mode = isNight(), list: string[] = [url(mode, f), url(mode, rest)];
    if (ready[mode]) for (let i = step; i <= 8; i += step) for (const k of [f + i, f - i]) if (k >= 0 && k < frames) list.push(url(mode, k));
    if (moon !== mode) for (const i of [0, step, -step]) list.push(url(1 - mode, f + i));
    store.need(list);
  };
  const pick = (night: number, f: number) => { for (let d = 0; d < frames; d++) { const b = store.get(url(night, f - d)) ?? store.get(url(night, f + d)); if (b) return b; } };
  const show = (night: number, f: number) => {
    const s = sheets[night], [cols, count] = sheet;
    let b: ImageBitmap | null = null;
    for (let d = 0; d <= step && !b; d++) b = store.get(url(night, f - d)) ?? store.get(url(night, f + d));
    if (!b && s?.complete && s.naturalWidth) {
      const i = clamp(Math.round(f / 2), 0, count - 1), w = s.naturalWidth / cols, h = w * 0.7;
      pen.drawImage(s, (i % cols) * w, Math.floor(i / cols) * h, w, h, 0, 0, canvas.width, canvas.height);
    } else if ((b ??= pick(night, f) ?? null)) pen.drawImage(b, 0, 0, canvas.width, canvas.height);
  };
  const draw = () => {
    const f = Math.round(at), day = moon < 1 ? pick(0, f) : undefined, night = moon > 0 ? pick(1, f) : undefined;
    if (!day && !night) return;
    pen.globalAlpha = 1;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (day) show(0, f);
    if (night) { pen.globalAlpha = day ? moon : 1; show(1, f); }
    el.classList.add("is-lit");
    hint.ready();
  };
  const aim = () => clamp(rest + pass * 16 + hand + nod * 12, 0, frames - 1);
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016), mode = isNight();
    last = t;
    const r = el.getBoundingClientRect(); pass = clamp((window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight, -0.8, 0.8);
    const goal = aim();
    at += (goal - at) * (1 - Math.exp(-(held || hold ? 40 : 9) * dt));
    if (Math.abs(goal - at) < 0.02) at = goal;
    knob.style.setProperty("--v", (((at - rest) / rest) * (REACH / 26)).toFixed(3));
    ahead(mode);
    if (pick(mode, rest)) moon += clamp(mode - moon, -dt / 0.9, dt / 0.9);
    plan();
    draw();
    if (at !== goal || (moon !== mode && pick(mode, rest))) wake();
  };
  const wake = () => { if (alive && near && !raf) raf = requestAnimationFrame(tick); };

  const hint = startHint(el, (v) => { nod = v; wake(); }, { own: true });
  // from where it stands at this moment, also in the middle of a hint
  const turnTo = (f: number) => { hand = clamp(f, 0, frames - 1) - rest - pass * 16; wake(); };
  let start = 0;
  startKnob(knob, hint, { grab: () => { held = true; turnTo((start = at)); }, pull: (dx) => turnTo(start + (dx / REACH) * rest), drop: () => { held = false; } }, signal, true);
  canvas.addEventListener("pointerdown", (e) => { if (e.button) return; hint.done(); hold = { x: e.clientX, from: at }; turnTo(at); canvas.setPointerCapture(e.pointerId); }, { signal });
  canvas.addEventListener("pointermove", (e) => { if (hold) turnTo(hold.from + (e.clientX - hold.x) / (canvas.clientWidth * 0.018)); }, { signal });
  for (const n of ["pointerup", "pointercancel"] as const) canvas.addEventListener(n, () => { hold = null; }, { signal });
  canvas.addEventListener("keydown", (e) => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault(); hint.done(); turnTo(aim() + k * 3);
  }, { signal });
  window.addEventListener("scroll", wake, { signal, passive: true });
  window.addEventListener("mode", () => { wake(); }, { signal });
  const size = () => { const w = Math.min(1000, Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio))); canvas.width = w; canvas.height = Math.round(w * 0.7); draw(); };
  const see = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); else store.drop(); }, { rootMargin: "60% 0px" });
  see.observe(el);
  window.addEventListener("resize", size, { signal });
  size();
  return () => { alive = false; hint.stop(); stop.abort(); see.disconnect(); cancelAnimationFrame(raf); store.end(); };
}
