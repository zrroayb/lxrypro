/**
 * The sign for "you can touch this" is the same everywhere: a soft light knob (.slot and .cursor in app/globals.css).
 * startHint: the knob of a section slides in its slot once or twice and the thing it belongs to moves with it, then it waits; the first touch ends it.
 * startKnob: the knob in its slot can be taken hold of as well, and the thing it belongs to follows.
 * startCursor: with a mouse the knob goes along with the pointer over everything that carries data-cursor ("drag", "in" or "go").
 */
export type Hint = { ready: () => void; done: (keep?: boolean) => void; stop: () => void };

export function startHint(el: HTMLElement, sway: (v: number) => void, { times = 2, pause = 4200, own = false } = {}): Hint {
  const slot = own ? null : el.querySelector<HTMLElement>(".slot"); // own: the section places its knob itself
  let raf = 0, timer = 0, seen = false, on = false, over = false, left = times;
  // v: how far to the side, -1 to 1; pull: how much the knob stretches while it is on its way
  const move = (v: number, pull = 0) => { sway(v); slot?.style.setProperty("--v", v.toFixed(3)); slot?.style.setProperty("--s", pull.toFixed(3)); };
  const run = () => {
    if (over || !seen || !on || !left) return;
    left--;
    const from = performance.now(), long = 2600;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - from) / long));
      move(Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI), Math.abs(Math.cos(p * Math.PI * 2)) * Math.sin(p * Math.PI)); // out to one side, over to the other, back to rest
      if (p < 1) raf = requestAnimationFrame(tick); else timer = window.setTimeout(run, pause);
    };
    raf = requestAnimationFrame(tick);
  };
  const begin = () => { clearTimeout(timer); if (seen && on && !over) el.classList.add("is-hinting"), (timer = window.setTimeout(run, 900)); };
  const halt = () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  const watch = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === seen) return;
    seen = e.isIntersecting;
    if (seen) begin(); else if (!over) halt(), move(0);
  }, { threshold: 0.4 });
  watch.observe(el);
  return {
    ready: () => { if (!on) (on = true), begin(); },
    // keep: the visitor is using the knob itself, so it stays where it is
    done: (keep = false) => { if (!keep) el.classList.remove("is-hinting"); if (over) return; over = true; halt(); move(0); el.classList.add("is-known"); },
    stop: () => { over = true; halt(); watch.disconnect(); },
  };
}

/** px from the middle of the slot to its end, for the knob; --v is 1.3 there */
export const REACH = 34;
/**
 * pull gets the way of the finger in px. The knob goes along as far as its slot allows and returns to the middle when it is let go; the finger may go on beyond the slot.
 * own: the knob shows where the thing stands (from one end of the slot to the other) and stays there; the section places it.
 */
export function startKnob(slot: HTMLElement, hint: Hint, on: { grab: (e: PointerEvent) => void; pull: (dx: number, e: PointerEvent) => void; drop: (e: PointerEvent) => void }, signal: AbortSignal, own = false) {
  let hold: { id: number; x: number; v: number } | null = null;
  const show = (v: number) => own || slot.style.setProperty("--v", Math.min(1.3, Math.max(-1.3, v)).toFixed(3)); // 1.3: the end of the slot
  slot.addEventListener("pointerdown", (e) => {
    if (e.button || hold) return;
    hold = { id: e.pointerId, x: e.clientX, v: +slot.style.getPropertyValue("--v") || 0 }; // it may be on its way just now
    hint.done(true);
    slot.classList.add("is-held"); slot.setPointerCapture(e.pointerId);
    show(hold.v); on.grab(e);
  }, { signal });
  slot.addEventListener("pointermove", (e) => { if (hold?.id !== e.pointerId) return; const dx = e.clientX - hold.x; show(hold.v + dx / 26); on.pull(dx, e); }, { signal });
  for (const n of ["pointerup", "pointercancel"] as const) slot.addEventListener(n, (e) => { if (hold?.id !== e.pointerId) return; hold = null; slot.classList.remove("is-held"); show(0); on.drop(e); }, { signal });
}

export function startCursor(): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const knob = document.createElement("i"), stop = new AbortController(), { signal } = stop, root = document.documentElement;
  knob.className = "cursor";
  knob.setAttribute("aria-hidden", "true");
  document.body.append(knob);
  root.classList.add("has-cursor");
  let x = 0, y = 0, wx = 0, wy = 0, raf = 0, last = 0, shown = false;
  const tick = (t: number) => {
    raf = 0;
    const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000 || 0.016) * 22); last = t;
    x += (wx - x) * k; y += (wy - y) * k;
    // it lags a little behind the pointer and stretches that way
    const dx = wx - x, dy = wy - y, far = Math.min(0.26, Math.hypot(dx, dy) / 260), turn = Math.atan2(dy, dx).toFixed(3);
    knob.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${turn}rad) scale(${(1 + far).toFixed(3)},${(1 - far * 0.6).toFixed(3)}) rotate(${-turn}rad)`;
    if (shown && Math.abs(wx - x) + Math.abs(wy - y) > 0.2) raf = requestAnimationFrame(tick);
  };
  const look = (target: Element | null) => {
    const kind = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
    if (kind) knob.dataset.kind = kind;
    if (!!kind === shown) return;
    shown = !!kind;
    if (shown) (x = wx), (y = wy);
    knob.classList.toggle("is-on", shown);
  };
  document.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; wx = e.clientX; wy = e.clientY; look(e.target as Element); raf ||= requestAnimationFrame(tick); }, { signal, passive: true });
  document.addEventListener("pointerdown", () => knob.classList.add("is-down"), { signal });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => knob.classList.remove("is-down"), { signal });
  // the page moves under a resting pointer
  window.addEventListener("scroll", () => { if (shown) look(document.elementFromPoint(wx, wy)); }, { signal, passive: true });
  root.addEventListener("pointerleave", () => look(null), { signal });
  return () => { stop.abort(); cancelAnimationFrame(raf); knob.remove(); root.classList.remove("has-cursor"); };
}
