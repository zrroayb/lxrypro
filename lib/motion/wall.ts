import { startHint } from "./hint";

/** The long wall with the framed photographs (public/home/duvar.webp): an ordinary sideways scroller that a mouse can also drag. */
export function startWall(el: HTMLElement): () => void {
  const view = el.querySelector<HTMLElement>("[data-wall-view]")!, stop = new AbortController(), { signal } = stop;
  let hold: { x: number; from: number; last: number; v: number; t: number } | null = null, raf = 0, base = 0;
  const hint = startHint(el, (v) => { if (!hold) view.scrollLeft = base + Math.max(0, v) * 90; }, { times: 1 });
  hint.ready();
  view.addEventListener("dragstart", (e) => e.preventDefault(), { signal }); // else the browser drags a copy of the picture along
  view.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button) { hint.done(); return; }
    hint.done(); cancelAnimationFrame(raf);
    hold = { x: e.clientX, from: view.scrollLeft, last: e.clientX, v: 0, t: e.timeStamp };
    view.setPointerCapture(e.pointerId);
  }, { signal });
  view.addEventListener("pointermove", (e) => {
    if (!hold) return;
    view.scrollLeft = hold.from - (e.clientX - hold.x);
    hold.v = hold.v * 0.6 + ((hold.last - e.clientX) / Math.max(1, e.timeStamp - hold.t)) * 0.4; hold.last = e.clientX; hold.t = e.timeStamp;
  }, { signal });
  const drop = (e: PointerEvent) => {
    if (!hold) return;
    let v = e.timeStamp - hold.t < 80 ? hold.v * 16 : 0;
    hold = null;
    const glide = () => { v *= 0.94; view.scrollLeft += v; if (Math.abs(v) > 0.4) raf = requestAnimationFrame(glide); };
    if (v) raf = requestAnimationFrame(glide);
  };
  view.addEventListener("pointerup", drop, { signal });
  view.addEventListener("pointercancel", drop, { signal });
  view.addEventListener("keydown", () => hint.done(), { signal });
  return () => { stop.abort(); hint.stop(); cancelAnimationFrame(raf); };
}
