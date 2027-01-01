import { startHint, startKnob } from "./hint";

/** The long wall with the framed photographs (public/home/duvar.webp): an ordinary sideways scroller that a mouse can also drag. */
export function startWall(el: HTMLElement): () => void {
  const view = el.querySelector<HTMLElement>("[data-wall-view]")!, stop = new AbortController(), { signal } = stop;
  let hold: { x: number; from: number; last: number; v: number; t: number } | null = null, raf = 0, base = 0;
  const hint = startHint(el, (v) => { if (!hold) view.scrollLeft = base + Math.max(0, v) * 90; }, { times: 1 });
  hint.ready();
  view.addEventListener("dragstart", (e) => e.preventDefault(), { signal }); // else the browser drags a copy of the picture along
  const take = (x: number, t: number) => { cancelAnimationFrame(raf); hold = { x, from: view.scrollLeft, last: x, v: 0, t }; };
  const pull = (x: number, t: number) => {
    if (!hold) return;
    view.scrollLeft = hold.from - (x - hold.x);
    hold.v = hold.v * 0.6 + ((hold.last - x) / Math.max(1, t - hold.t)) * 0.4; hold.last = x; hold.t = t;
  };
  view.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button) { hint.done(); return; }
    hint.done(); take(e.clientX, e.timeStamp);
    view.setPointerCapture(e.pointerId);
  }, { signal });
  view.addEventListener("pointermove", (e) => pull(e.clientX, e.timeStamp), { signal });
  const drop = (e: PointerEvent) => {
    if (!hold) return;
    let v = e.timeStamp - hold.t < 80 ? hold.v * 16 : 0;
    hold = null;
    const glide = () => { v *= 0.94; view.scrollLeft += v; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide); };
    if (v) raf = requestAnimationFrame(glide);
  };
  view.addEventListener("pointerup", drop, { signal });
  view.addEventListener("pointercancel", drop, { signal });
  // the knob goes the way the visitor wants to walk, and a short pull is a long way along the wall
  startKnob(el.querySelector<HTMLElement>(".slot")!, hint, { grab: (e) => take(0, e.timeStamp), pull: (dx, e) => pull(-dx * 6, e.timeStamp), drop }, signal);
  view.addEventListener("keydown", () => hint.done(), { signal });
  return () => { stop.abort(); hint.stop(); cancelAnimationFrame(raf); };
}
