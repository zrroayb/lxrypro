/**
 * The first screen as a drone film. The still of its first moment is there at once, the film starts over it as soon as it can
 * play and stops on its last view; there a still picture, sharper than any film, takes its place. Picking a time of day shows that same view as a picture of that time.
 * If the film may not or cannot play, the last view is shown, at sunset like the film. An iPhone that saves power refuses a film of its own accord, but not at a touch. A slow line gets a lighter film (film-hafif.mp4, same size, smaller file);
 * should that still stop twice on its way, the picture takes over at once.
 */
const WAIT = 7000; // a slow line gets the last view instead of a late film

/** Was the first picture slow to come? In Mbit/s, over the time its bytes took; other files share the line then, so the line itself is about twice as fast. */
function slow(need: number) {
  const e = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).find((r) => /\/acilis\/ilk/.test(r.name));
  return !!e?.transferSize && !!e.encodedBodySize && (e.encodedBodySize * 8) / 1000 / Math.max(1, e.responseEnd - e.responseStart) < need;
}

export function startFilm(el: HTMLElement): () => void {
  const film = el.querySelector("video")!, state = () => el.dataset.film, stop = new AbortController(), { signal } = stop;
  // the last view as a picture: fetched while the film runs, shown once it is ready
  const last = [...el.querySelectorAll<HTMLImageElement>(".rise-aksam img")], fetchLast = () => last.forEach((i) => (i.loading = "eager"));
  const end = () => {
    if (state() === "over" || state() === "still") return;
    clearTimeout(late);
    film.pause();
    el.dataset.film = "over";
    fetchLast();
    Promise.all(last.map((i) => i.decode().catch(() => {}))).then(() => state() === "over" && el.setAttribute("data-sharp", ""));
  };
  const late = window.setTimeout(() => { if (!state()) end(); }, WAIT);
  const picked = () => { clearTimeout(late); film.pause(); el.dataset.film = "still"; };
  const seen = () => { if (!state() && film.currentTime > 0 && !film.error) { clearTimeout(late); el.dataset.film = "plays"; fetchLast(); } };
  let stops = 0;
  const waits = () => { if (film.readyState < 3 && !film.ended && state() === "plays" && ++stops > 1) end(); };
  const play = () => film.play().catch((e: Error) => {
    if (e.name !== "NotAllowedError") return e.name === "AbortError" ? undefined : end();
    const touch = () => { if (!state()) film.play().catch(() => {}); };
    window.setTimeout(() => { if (!state() && !signal.aborted) end(); }, 4000);
    for (const type of ["touchend", "click"]) window.addEventListener(type, touch, { signal, passive: true });
  });
  window.addEventListener("picked", picked, { signal });
  if (window.scrollY > window.innerHeight * 0.5) { end(); return () => stop.abort(); }
  film.muted = true; // React leaves the attribute out of the page, and only a silent film may start by itself
  film.addEventListener("timeupdate", seen, { signal });
  film.addEventListener("ended", end, { signal });
  film.addEventListener("waiting", waits, { signal });
  film.addEventListener("error", end, { signal });
  const tall = window.matchMedia("(max-aspect-ratio: 9/10)").matches, src = tall ? film.dataset.tall! : film.dataset.wide!;
  // the first picture comes whole before the film asks for its share of the line
  const go = () => { if (state() || signal.aborted) return; film.src = slow(tall ? 1.8 : 6) ? src.replace(".mp4", "-hafif.mp4") : src; play(); };
  el.querySelector<HTMLImageElement>(".rise-ilk img")!.decode().catch(() => {}).then(() => setTimeout(go));
  // out of sight it rests
  const eye = new IntersectionObserver(([e]) => { if (state() !== "plays" || film.ended) return; if (e.isIntersecting) film.play().catch(() => {}); else film.pause(); });
  eye.observe(el);
  return () => { stop.abort(); eye.disconnect(); clearTimeout(late); film.pause(); };
}
