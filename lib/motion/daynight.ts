import { startHint } from "./hint";

/** The line between the day and the night picture follows the slider: by mouse, finger or arrow keys. */
export function startDayNight(el: HTMLElement): () => void {
  const view = el.querySelector<HTMLElement>(".dn-view")!, input = el.querySelector("input")!, stop = new AbortController(), { signal } = stop;
  const set = () => view.style.setProperty("--x", String(+input.value / 100));
  input.hidden = false;
  // the line sways a little when it comes into view, so that it is seen to move
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hint = still ? null : startHint(view, (v) => view.style.setProperty("--x", String(+input.value / 100 + v * 0.13)), { times: 1 });
  hint?.ready();
  input.addEventListener("pointerdown", () => hint?.done(), { signal });
  input.addEventListener("input", () => { hint?.done(); set(); }, { signal });
  // whole steps with the keys, fine ones by hand
  input.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4 }[e.key];
    if (!by) return;
    e.preventDefault();
    hint?.done();
    input.value = String(+input.value + by);
    set();
  }, { signal });
  set();
  return () => { stop.abort(); hint?.stop(); };
}
