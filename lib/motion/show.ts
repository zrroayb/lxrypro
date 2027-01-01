/**
 * The showroom: house models in a row. The one in the middle stands in the light, the others wait in the dark with their
 * windows on. Every model is a set of pictures of it turning (public/koleksiyon): <slug>/00.webp … in the sun, <slug>-ay/00.webp …
 * in the moonlight, and a small sheet of the whole turn for the waiting ones, <slug>-gun.webp and <slug>-gece.webp. The page is in
 * one of the two modes; when the visitor changes it, the light on the models goes over with it. Moving the row turns the models a little, coming closer lets the visitor turn one.
 */
import { REACH, startHint, startKnob } from "./hint";

type Set = { frames: number; rest: number; step: number; sheet: [number, number]; slugs: string[] };
const RATIO = 1000 / 700;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export function startShow(el: HTMLElement): () => void {
  const set: Set = JSON.parse(el.dataset.show!), n = set.slugs.length, abort = new AbortController(), { signal } = abort;
  const first = el.querySelector<HTMLImageElement>("[data-first]")!, canvas = el.querySelector("canvas")!, pen = canvas.getContext("2d")!, items = [...el.querySelectorAll<HTMLElement>("[data-model]")];
  const phone = window.matchMedia("(max-width: 767px)").matches, every = phone ? 2 : 1;
  const tall = window.matchMedia("(max-width: 767px) and (min-height: 541px), (max-width: 1023px) and (orientation: portrait)").matches; // upright screens: the text goes under the house
  const mod = (v: number) => ((v % n) + n) % n;
  const sheets: (HTMLImageElement | undefined)[][] = [[], []], lights = [0, 1].map(() => set.slugs.map(() => new Map<number, ImageBitmap | null>()));
  // pos: which model is in the middle (runs on past the last one); open: 1 when it has come closer; turn: turned by hand, in frames
  let pos = 0, speed = 0, goal = 0, open = 0, wantOpen = 0, spread = 0, lamp = 0, seen = false, turn = 0, wantTurn = 0, active = -1;
  // mode: 0 day, 1 night; moon goes from one to the other
  const isNight = () => +(document.documentElement.dataset.mode !== "day");
  let mode = isNight(), moon = mode;
  let raf = 0, last = 0, W = 0, H = 0, alive = true, near = false;

  // ---- pictures
  const waiting: [number, number, number][] = [];
  let busy = 0;
  const pump = () => {
    while (alive && busy < 6 && waiting.length) {
      const [m, f, q] = waiting.shift()!, map = lights[q][m];
      busy++;
      fetch(`/koleksiyon/${set.slugs[m]}${q ? "-ay" : ""}/${String(f).padStart(2, "0")}.webp`, { signal }).then((r) => r.blob()).then((b) => createImageBitmap(b))
        .then((b) => { if (!alive || !map.has(f)) b.close(); else map.set(f, b), wake(); }).catch(() => map.delete(f)).finally(() => (busy--, pump()));
    }
  };
  /** frames that the next move can show: the middle model both ways, its neighbours on their way in; the rest is let go */
  const plan = () => {
    if (!near) return;
    const light = lights[mode], now = mod(Math.round(goal)), s = Math.ceil(set.step), want = new Map<string, [number, number]>(), add = (m: number, f: number) => { if (f >= 0 && f < set.frames) want.set(`${m}/${f}`, [m, f]); };
    add(now, set.rest); add(mod(now + 1), set.rest); add(mod(now - 1), set.rest);
    for (let i = 1; i <= s; i++) if (i % every === 0) for (const k of [-1, 1]) if (i % 2 === 0 || i < 7) add(now, set.rest + k * i), i % 2 || (add(mod(now + 1), set.rest - i), add(mod(now - 1), set.rest + i));
    if (wantOpen) for (let f = 0; f < set.frames; f++) if ((f - set.rest) % every === 0) add(now, f);
    waiting.length = 0;
    light.forEach((map, m) => map.forEach((b, f) => { if (!want.has(`${m}/${f}`) && (b || Math.abs(m - now) > 1)) b?.close(), map.delete(f); }));
    want.forEach(([m, f]) => { if (!light[m].get(f)) light[m].set(f, null), waiting.push([m, f, mode]); });
    pump();
  };
  /** decoded frames are large: the other light goes once it is no longer shown, all of them while the visitor is further down */
  const release = (q: number) => lights[q].forEach((map) => { map.forEach((b) => b?.close()); map.clear(); });
  const closest = (q: number, m: number, f: number, far = 99) => {
    let best: ImageBitmap | null = null, d = far;
    lights[q][m].forEach((b, i) => { if (b && Math.abs(i - f) < d) (best = b), (d = Math.abs(i - f)); });
    return best;
  };
  const begin = () => {
    near = true;
    fetchSheets(); plan();
  };
  const fetchSheets = () => {
    const q = mode;
    if (sheets[q].length) return;
    sheets[q].length = n;
    set.slugs.forEach((s, m) => { const i = new Image(); i.decoding = "async"; i.src = `/koleksiyon/${s}-${q ? "gece" : "gun"}${phone ? "-small" : ""}.webp`; i.decode().then(() => ((sheets[q][m] = i), wake()), () => {}); });
  };

  // ---- drawing
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 2 : 1.5);
    W = el.clientWidth; H = el.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.imageSmoothingQuality = "high"; wake();
  };
  const place = (off: number) => {
    const a = Math.abs(off), w = Math.min(W * (tall ? 1.08 : 0.64), H * 0.68 * RATIO), o = smooth(open);
    const mid = 1 - clamp(a), x = Math.sign(off) * (clamp(a) * (tall ? 0.56 : 0.69) + Math.max(0, a - 1) * 0.47) * w * spread * (1 + o * 0.7);
    const zoom = 0.6 + 0.4 * smooth(mid) - 0.06 * clamp(a - 1) + o * mid * (tall ? 0.02 : 0.3);
    return { w: w * zoom, x: W / 2 + x + o * mid * (tall ? 0 : 0.15 * W), y: H * (tall ? 0.43 : 0.46) - clamp(a, 0, 2) * H * 0.035 - o * mid * H * (tall ? 0.11 : -0.04), a, mid };
  };
  const draw = () => {
    pen.clearRect(0, 0, W, H);
    const all = set.slugs.map((_, m) => { let off = mod(m - pos); if (off > n / 2) off -= n; return { m, off }; }).filter((q) => Math.abs(q.off) < 3).sort((a, b) => Math.abs(b.off) - Math.abs(a.off));
    for (const { m, off } of all) {
      const p = place(off), h = p.w / RATIO, seenBy = clamp(3 - p.a) * (p.a > 0.001 ? 1 - clamp(p.a) * (1 - spread) : 1) * (1 - smooth(open) * clamp(p.a));
      if (seenBy <= 0 || p.x + p.w / 2 < 0 || p.x - p.w / 2 > W) continue;
      const f = clamp(set.rest - off * set.step + (1 - clamp(p.a)) * turn, 0, set.frames - 1), lit = smooth(p.mid * 1.15) * smooth(lamp);
      // its shadow in the pool of light
      const sy = p.y + h * 0.27, g = pen.createRadialGradient(0, 0, 0, 0, 0, p.w * 0.46);
      const dark = moon > 0.5 ? "3,4,8" : "70,50,32", deep = moon > 0.5 ? [0.8, 0.5] : [0.5, 0.24];
      g.addColorStop(0, `rgba(${dark},${deep[0]})`); g.addColorStop(0.6, `rgba(${dark},${deep[1]})`); g.addColorStop(1, `rgba(${dark},0)`);
      pen.save(); pen.globalAlpha = seenBy * 0.9 * Math.abs(moon * 2 - 1); pen.translate(p.x, sy); pen.scale(1, 0.24); pen.fillStyle = g; pen.fillRect(-p.w / 2, -p.w / 2, p.w, p.w); pen.restore();
      // by day first, the night comes over it: the outline is the same, so nothing shows through
      for (const q of [0, 1]) {
        const cover = q ? moon : moon < 1 ? 1 : 0;
        if (!cover) continue;
        const sheet = sheets[q][m], pic = lit > 0 ? closest(q, m, f, sheet ? every + 0.6 : 99) : null, wait = (q ? 0.5 : 0.42) + (q ? 0.5 : 0.58) * p.mid; // the waiting ones stand back: in the haze by day, in the dark by night
        if (q && m === 0 && lamp < 1 && first.naturalWidth) (pen.globalAlpha = seenBy * cover), pen.drawImage(first, p.x - p.w / 2, p.y - h / 2, p.w, h);
        else if (sheet && !(pic && lit > 0.995)) {
          const [cols, count] = set.sheet, i = clamp(Math.round(f / 2), 0, count - 1), cw = sheet.naturalWidth / cols, ch = cw / RATIO;
          pen.globalAlpha = seenBy * cover * wait; pen.drawImage(sheet, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch, p.x - p.w / 2, p.y - h / 2, p.w, h);
        }
        if (pic) (pen.globalAlpha = seenBy * cover * lit), pen.drawImage(pic, p.x - p.w / 2, p.y - h / 2, p.w, h);
      }
    }
    pen.globalAlpha = 1;
    const between = Math.abs(pos - Math.round(pos)) * 2;
    el.style.setProperty("--lit", ((1 - 0.4 * between) * (1 - 0.75 * smooth(open)) * smooth(lamp)).toFixed(3));
    el.style.setProperty("--open", smooth(open).toFixed(3));
  };
  /** the lamp waits for the first model in the light and for a moment of dark */
  const born = performance.now();
  let on = false; // once it is on it stays on, also after the first model's pictures have been let go
  const ready = () => (on ||= seen && !!closest(mode, mod(Math.round(goal)), set.rest) && first.complete && performance.now() - born > 700);
  const tick = (t: number) => {
    raf = 0;
    const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t;
    if (!drag || drag.turning) { // a spring without overshoot; two half steps keep it steady at low frame rates
      for (let i = 0; i < 2; i++) (speed += (46 * (goal - pos) - 13.6 * speed) * (dt / 2)), (pos += speed * (dt / 2));
      if (Math.abs(goal - pos) < 0.0004 && Math.abs(speed) < 0.002) (pos = goal), (speed = 0);
    }
    const to = (v: number, g: number, k: number) => (Math.abs(g - v) < 0.002 ? g : v + (g - v) * (1 - Math.exp(-dt * k)));
    open = to(open, wantOpen, 4.2); lamp = to(lamp, ready() ? 1 : 0, 1.7); spread = to(spread, seen && lamp > 0.45 ? 1 : 0, 2.2); turn = to(turn, wantTurn, drag?.turning ? 40 : 12);
    turner.style.setProperty("--v", ((turn / set.rest) * (REACH / 26) * wantOpen).toFixed(3));
    if (closest(mode, mod(Math.round(goal)), set.rest)) moon = to(moon, mode, 3.2);
    if (moon === mode && lights[1 - mode].some((map) => map.size)) release(1 - mode);
    draw();
    if (first.complete) el.classList.add("is-lit");
    if (spread > 0.98) hint.ready();
    if (pos !== goal || speed || open !== wantOpen || (ready() && lamp !== 1) || (seen && lamp > 0.45 && spread !== 1) || turn !== wantTurn || (moon !== mode && closest(mode, mod(Math.round(goal)), set.rest))) wake();
  };
  const wake = () => { if (alive && near) raf ||= requestAnimationFrame(tick); };

  // ---- moving
  const hint = startHint(el, (v) => { if (drag || (wantOpen && v)) return; wantTurn = v * 6; wake(); });
  const name = () => {
    const now = mod(Math.round(goal));
    if (now !== active) (active = now), items.forEach((li, i) => { li.classList.toggle("is-now", i === now); li.inert = i !== now; });
    plan(); wake();
  };
  const go = (k: number) => { hint.done(); goal = Math.round(goal) + k; name(); };
  const come = (yes: boolean) => {
    hint.done();
    wantOpen = yes ? 1 : 0; wantTurn = 0; el.classList.toggle("is-open", yes); plan(); wake();
    if (el.contains(document.activeElement)) (yes ? el.querySelector<HTMLElement>("[data-back]") : items[active].querySelector<HTMLElement>("[data-open]"))?.focus({ preventScroll: true });
  };
  let drag: { x: number; from: number; t: number; v: number; lx: number; moved: boolean; turning: boolean } | null = null;
  const slot = () => Math.max(160, place(1).x - W / 2);
  const turner = el.querySelector<HTMLElement>(".show-turn .slot")!;
  const take = (x: number, t: number) => { drag = { x, from: wantOpen ? wantTurn : pos, t, v: 0, lx: x, moved: false, turning: !!wantOpen }; };
  const pull = (x: number, t: number, knob = false) => {
    if (!drag) return;
    const dx = x - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) hint.done(knob);
    drag.moved = true;
    if (drag.turning) wantTurn = clamp(drag.from + dx / (W * 0.011), -set.rest, set.frames - 1 - set.rest);
    else {
      const dt = Math.max(1, t - drag.t); drag.v = drag.v * 0.6 + ((x - drag.lx) / dt) * 0.4; drag.t = t; drag.lx = x;
      pos = drag.from - dx / slot(); speed = 0;
      if (Math.round(pos) !== goal) (goal = Math.round(pos)), name();
    }
    wake();
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    take(e.clientX, e.timeStamp);
    canvas.setPointerCapture(e.pointerId);
  }, { signal });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) { // over the house a press comes closer, beside it the row moves
      canvas.dataset.cursor = !wantOpen && Math.abs(e.clientX - el.getBoundingClientRect().left - W / 2) < place(0).w * 0.42 ? "in" : "drag";
      return;
    }
    canvas.dataset.cursor = "drag";
    pull(e.clientX, e.timeStamp);
  }, { signal });
  const drop = (e: PointerEvent) => {
    const d = drag; drag = null;
    if (!d) return;
    if (d.moved && !d.turning) {
      const v = e.timeStamp - d.t < 90 ? -d.v : 0;
      goal = Math.round(pos + clamp(v * 0.45, -1, 1)); speed = clamp((v * 1000) / slot(), -5, 5); name();
    } else if (!d.moved && e.type === "pointerup" && e.currentTarget === canvas) {
      const x = e.clientX - el.getBoundingClientRect().left - W / 2, half = place(0).w * 0.42;
      if (wantOpen) { if (x < -W * 0.2 && !tall) come(false); }
      else if (Math.abs(x) < half) come(true); else go(Math.sign(x));
    }
    wake();
  };
  canvas.addEventListener("pointerup", drop, { signal });
  canvas.addEventListener("pointercancel", drop, { signal });
  // the knob under the row: at the end of its slot the next house stands in the middle. The one beside an open house: the ends of its slot are the ends of the turn
  startKnob(el.querySelector<HTMLElement>(".hint .slot")!, hint, { grab: (e) => take(0, e.timeStamp), pull: (dx, e) => pull((clamp(dx, -REACH, REACH) / REACH) * slot(), e.timeStamp, true), drop: (e) => { if (drag) drag.v = 0; drop(e); } }, signal);
  startKnob(turner, hint, { grab: (e) => take(0, e.timeStamp), pull: (dx, e) => pull((dx / REACH) * set.rest * W * 0.011, e.timeStamp), drop }, signal, true);
  // two fingers sideways on a trackpad: one swipe is one step
  let swipe = 0, quiet = 0;
  el.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
    e.preventDefault();
    if (wantOpen) return;
    if (e.timeStamp - quiet > 180) swipe = 0;
    quiet = e.timeStamp;
    if (Math.abs(swipe) >= 60) return;
    swipe += e.deltaX;
    if (Math.abs(swipe) >= 60) go(Math.sign(swipe));
  }, { signal, passive: false });
  el.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-go],[data-open],[data-back]");
    if (!b) return;
    if (b.dataset.go) go(+b.dataset.go); else come("open" in b.dataset);
  }, { signal });
  document.addEventListener("keydown", (e) => {
    const r = el.getBoundingClientRect(), k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (r.top > H * 0.4 || r.bottom < H * 0.6 || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === "Escape" && wantOpen) come(false);
    else if (k && wantOpen) (wantTurn = clamp(wantTurn - k * 4, -set.rest, set.frames - 1 - set.rest)), wake();
    else if (k) go(k);
  }, { signal });

  // ---- day and night
  window.addEventListener("mode", () => {
    mode = isNight();
    if (!near) { moon = mode; fetchSheets(); return; }
    fetchSheets(); plan(); wake();
  }, { signal });

  const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) begin(), wake(); else if (near) (near = false), cancelAnimationFrame(raf), (raf = 0), (waiting.length = 0), release(0), release(1); }, { rootMargin: "60% 0px" });
  const here = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) (seen = true), wake(); }, { threshold: 0.55 });
  const patience = setTimeout(wake, 720);
  first.decode().then(wake, wake);
  soon.observe(el); here.observe(el);
  window.addEventListener("resize", size, { signal });
  size(); name();
  return () => { alive = false; hint.stop(); clearTimeout(patience); abort.abort(); soon.disconnect(); here.disconnect(); cancelAnimationFrame(raf); lights.forEach((l) => l.forEach((m) => m.forEach((b) => b?.close()))); };
}
