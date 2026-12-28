/**
 * The sign for "you can touch this" is the same everywhere: a thin ring (.ring in app/globals.css).
 * startHint: the ring of a section sways once or twice and the thing it belongs to moves with it, then it waits; the first touch ends it.
 * startCursor: with a mouse the ring goes along with the pointer over everything that carries data-cursor ("drag", "in" or "go").
 */
export type Hint = { ready: () => void; done: () => void; stop: () => void };

export function startHint(el: HTMLElement, sway: (v: number) => void, { times = 2, pause = 4200 } = {}): Hint {
  const ring = el.querySelector<HTMLElement>(".ring");
  let raf = 0, timer = 0, seen = false, on = false, over = false, left = times;
  const move = (v: number) => { sway(v); if (ring) ring.style.translate = `${(v * 26).toFixed(1)}px 0`; };
  const run = () => {
    if (over || !seen || !on || !left) return;
    left--;
    const from = performance.now(), long = 2600;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - from) / long));
      move(Math.sin(p * Math.PI * 2) * Math.sin(p * Math.PI)); // out to one side, over to the other, back to rest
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
  }, { threshold: 0.45 });
  watch.observe(el);
  return {
    ready: () => { if (!on) (on = true), begin(); },
    done: () => { if (over) return; over = true; halt(); move(0); el.classList.remove("is-hinting"); el.classList.add("is-known"); },
    stop: () => { over = true; halt(); watch.disconnect(); },
  };
}

export function startCursor(): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const ring = document.createElement("i"), stop = new AbortController(), { signal } = stop, root = document.documentElement;
  ring.className = "ring cursor";
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);
  root.classList.add("has-cursor");
  let x = 0, y = 0, wx = 0, wy = 0, raf = 0, last = 0, shown = false;
  const tick = (t: number) => {
    raf = 0;
    const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000 || 0.016) * 22); last = t;
    x += (wx - x) * k; y += (wy - y) * k;
    ring.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    if (shown && Math.abs(wx - x) + Math.abs(wy - y) > 0.2) raf = requestAnimationFrame(tick);
  };
  const look = (target: Element | null) => {
    const kind = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
    if (kind) ring.dataset.kind = kind;
    if (!!kind === shown) return;
    shown = !!kind;
    if (shown) (x = wx), (y = wy);
    ring.classList.toggle("is-on", shown);
  };
  document.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; wx = e.clientX; wy = e.clientY; look(e.target as Element); raf ||= requestAnimationFrame(tick); }, { signal, passive: true });
  document.addEventListener("pointerdown", () => ring.classList.add("is-down"), { signal });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => ring.classList.remove("is-down"), { signal });
  // the page moves under a resting pointer
  window.addEventListener("scroll", () => { if (shown) look(document.elementFromPoint(wx, wy)); }, { signal, passive: true });
  root.addEventListener("pointerleave", () => look(null), { signal });
  return () => { stop.abort(); cancelAnimationFrame(raf); ring.remove(); root.classList.remove("has-cursor"); };
}
