/**
 * The opening of a project page walks into the house: from the cover picture over the terrace, through the door, into the room.
 * One small scroll, swipe or key press is enough, the film then goes all the way by itself. Another one on the way makes it hurry,
 * one upwards brings the cover back. The page keeps still meanwhile; once inside it scrolls on as usual.
 * The first and the last view are the sharp project pictures; a film that cannot play in time is skipped, the room fades in instead.
 * Films: public/koleksiyon/<name>.mp4 by day, <name>-ay by night; upright phones take <name>-dar and <name>-dar-ay.
 */
const PATIENCE = 2500; // ms without a new picture before the film is skipped
const HURRY = 2.5;

export function startWalk(el: HTMLElement): () => void {
  const { name }: { name: string } = JSON.parse(el.dataset.walk!), film = el.querySelector("video")!, head = document.querySelector("[data-head]");
  const stop = new AbortController(), { signal } = stop, narrow = window.matchMedia("(max-width: 767px) and (orientation: portrait)").matches;
  let place: "door" | "way" | "in" = "door", watch = 0;
  /** the page may scroll on with the gesture that is going on */
  let free = false;

  const fetchFilm = () => { film.src = `/koleksiyon/${name}${narrow ? "-dar" : ""}${document.documentElement.dataset.hour === "night" ? "-ay" : ""}.mp4`; film.preload = "auto"; film.load(); };
  const to = (next: typeof place) => {
    place = next; free = false;
    clearInterval(watch);
    el.classList.toggle("is-walking", next !== "door");
    el.classList.toggle("is-in", next === "in");
    if (next !== "way") film.pause();
    head?.classList.toggle("is-away", next === "way");
  };
  const arrive = () => { if (place === "way") to("in"); };
  const leave = () => { el.classList.remove("has-film"); to("door"); };
  const go = () => {
    if (place === "way") { film.playbackRate = HURRY; return; }
    if (place === "in") return;
    if (!film.src) fetchFilm();
    film.currentTime = 0;
    film.playbackRate = 1;
    to("way");
    film.play().catch((e) => { if (e.name !== "AbortError") arrive(); });
    let was = 0, since = performance.now();
    watch = window.setInterval(() => {
      const now = performance.now();
      if (document.hidden || film.currentTime !== was) was = film.currentTime, since = now;
      else if (now - since > PATIENCE) arrive();
    }, 250);
  };
  film.addEventListener("timeupdate", () => { if (place === "way" && film.currentTime > 0) el.classList.add("has-film"); }, { signal });
  film.addEventListener("ended", arrive, { signal });
  film.addEventListener("error", arrive, { signal });
  el.querySelector("[data-walk-go]")?.addEventListener("click", go, { signal });

  // the cover fills the screen and the page stands at its very top
  const here = () => window.scrollY <= 1 && !document.querySelector("[data-menu][open]");
  /** down or up, by a gesture of its own or the rest of the last one; true: the page must not move */
  const move = (down: boolean, fresh: boolean) => {
    if (!here()) return false;
    if (place === "in") {
      if (down) { free ||= fresh; return !free; }
      if (fresh) leave();
      return true;
    }
    if (down) { if (fresh) go(); return true; }
    if (place === "way") { if (fresh) leave(); return true; }
    return false;
  };

  // A wheel has no beginning and a trackpad rolls on after the fingers have left: a new gesture comes after a pause,
  // the other way, clearly stronger than the last event, or as a wheel that is turned on and on without getting weaker.
  let last = -1e4, took = -1e4, prev = 0, peak = 0;
  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const d = e.deltaY * (e.deltaMode ? 30 : 1), a = Math.abs(d), t = e.timeStamp, pause = t - last > 180;
    const fresh = pause || (a > 3 && d * prev < 0) || (d > 0 && ((t - took > 900 && a >= peak * 0.9 && a > 3) || (t - took > 500 && a > Math.abs(prev) * 1.6 && a > 20)));
    if (fresh) took = t, peak = a; else peak = Math.max(peak, a);
    last = t; prev = d;
    if (move(d > 0, fresh)) e.preventDefault(), e.stopImmediatePropagation();
  }, { signal, passive: false, capture: true });

  let y0 = 0, used = false, early = false;
  el.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; used = false; early = place === "way"; }, { signal, passive: true });
  el.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1 || !e.cancelable || !here()) return;
    const d = y0 - e.touches[0].clientY;
    if (place === "door" && d < 0 && !used) return; // pulling down to reload
    if (place === "in" && d > 0 && !used && !early) return; // on to the text
    e.preventDefault();
    if (!used && Math.abs(d) > 18) used = true, move(d > 0, true);
  }, { signal, passive: false });

  window.addEventListener("keydown", (e) => {
    const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey), up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
    if ((!down && !up) || e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.("a, button, input, select, textarea, summary")) return;
    if (move(down, !e.repeat)) e.preventDefault();
  }, { signal });

  window.addEventListener("mode", () => { arrive(); if (film.src) fetchFilm(); }, { signal });
  // whoever jumps further down finds the room on the way back
  const eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting) arrive(); });
  eye.observe(el);
  // the page itself comes first
  if (document.readyState === "complete") fetchFilm(); else window.addEventListener("load", () => { if (!film.src) fetchFilm(); }, { signal, once: true });
  return () => { stop.abort(); eye.disconnect(); clearInterval(watch); film.pause(); };
}
