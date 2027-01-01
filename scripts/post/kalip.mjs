/**
 * Post kalıpları: her kalıp, içeriği alıp satır içi stilli HTML döndürür.
 * Renk, yazı tipi, ad ve logo site.config.ts dosyasından gelir; burada firma bilgisi yoktur.
 * brand: uret.mjs hazırlar. img(yol, css): görselin etiketini yazar (diskten ya da tasarım sayfasından).
 */
export const SIZES = { post: [1080, 1350], story: [1080, 1920] };
const M = 76, W = 1080, IN = W - 2 * M;

export function kalip(brand, img) {
  const display = "font-family: Marcellus, Optima, Georgia, serif; font-weight: 400; letter-spacing: -0.018em";
  const text = "font-family: 'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif";
  const grounds = {
    kirec: { bg: brand.light.paper, ink: brand.light.ink, soft: brand.light.muted, line: brand.light.line, shade: "rgba(60,42,24,0.085)", door: brand.light.accent },
    golge: { bg: brand.dark.paper, ink: brand.dark.ink, soft: brand.dark.muted, line: brand.dark.line, shade: "rgba(255,255,255,0.045)", door: brand.dark.accent },
    kiremit: { bg: brand.light.accent, ink: "#ffffff", soft: "#ffe3dc", line: "rgba(255,255,255,0.4)", shade: "rgba(50,6,0,0.17)", door: null },
  };
  const g = (name) => grounds[name] ?? grounds.kirec;

  /* logo: sitedeki ile aynı hesap (components/Mark.tsx) */
  const PIER = 6, H = 62, TOP = 7;
  const arch = (x, w) => `M${x} ${H}V${TOP + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${TOP + w / 2}V${H}Z`;
  let end = PIER;
  const arches = brand.arches.map((w) => { const a = { x: end, w }; end += w + PIER; return a; });
  const mark = (h, ink, door) => `<svg aria-hidden="true" width="${Math.round((h * end) / H)}" height="${h}" viewBox="0 0 ${end} ${H}" style="display: block; flex: none"><path fill="${ink}" fill-rule="evenodd" d="M0 0H${end}V${H}H0Z${arches.map((a) => arch(a.x, a.w)).join("")}"></path>${door ? `<path fill="${door}" d="${arch(arches.at(-1).x, arches.at(-1).w)}"></path>` : ""}</svg>`;

  /* imza: her postta aynı yerde, aynı boyda */
  const sign = (c, place, bottom = M) => `<div style="position: absolute; left: ${M}px; right: ${M}px; bottom: ${bottom}px; display: flex; align-items: center; gap: 20px; color: ${c.ink}">${mark(50, c.ink, c.door)}<div style="${display}; font-size: 44px; line-height: 50px">${brand.word}</div><div style="${text}; font-size: 28px; line-height: 50px; margin-left: auto; color: ${c.soft}">${place}</div></div>`;
  const root = (w, h, c, body) => `<div style="width: ${w}px; height: ${h}px; position: relative; overflow: hidden; background: ${c.bg}; color: ${c.ink}">${body}</div>`;
  const h1 = (size, words, extra = "") => `<h1 style="margin: 0; ${display}; font-size: ${size}px; line-height: 1.08; text-wrap: balance; ${extra}">${words}</h1>`;
  const p = (c, words, extra = "") => words ? `<p style="margin: 0; ${text}; font-size: 36px; line-height: 1.42; color: ${c.soft}; text-wrap: pretty; ${extra}">${words}</p>` : "";

  /* kemer sırası: logonun kemerleri, aynı oranlarla; içinden tek fotoğraf görünür */
  const arcade = (src, x, y, w, h, pos, scale = 1) => {
    const gap = 22, sum = brand.arches.reduce((a, b) => a + b), unit = (w - gap * (brand.arches.length - 1)) / sum;
    let left = 0;
    return brand.arches.map((a, i) => {
      const aw = i === brand.arches.length - 1 ? w - left : Math.round(a * unit);
      const out = `<div style="position: absolute; left: ${x + left}px; top: ${y}px; width: ${aw}px; height: ${h}px; overflow: hidden; border-radius: ${aw / 2}px ${aw / 2}px 0 0">${img(src, `position: absolute; left: ${-left}px; top: 0; width: ${w}px; height: ${h}px; max-width: none; object-fit: cover; object-position: ${pos}; transform: scale(${scale}); transform-origin: ${pos}`)}</div>`;
      left += aw + gap;
      return out;
    }).join("");
  };
  /* kemerlerin yere düşen gölgesi */
  const shade = (c, w, h) => {
    const top = h * 0.38, k = w / 84;
    let x = 0;
    const d = brand.arches.map((a) => { const aw = a * k, s = `M${x} ${h + 10}V${top + aw / 2}A${aw / 2} ${aw / 2} 0 0 1 ${x + aw} ${top + aw / 2}V${h + 10}Z`; x += aw + 7 * k; return s; }).join("");
    return `<svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position: absolute; left: 0; top: 0"><path transform="translate(${h * 0.5} 0) skewX(-28)" fill="${c.shade}" d="${d}"></path></svg>`;
  };
  const fade = (top, from) => `<div style="position: absolute; left: 0; right: 0; ${top ? "top" : "bottom"}: 0; height: ${from}px; background: linear-gradient(${top ? "to bottom" : "to top"}, rgba(8,10,16,0.62), rgba(8,10,16,0))"></div>`;
  const full = (src, pos) => img(src, `position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; object-position: ${pos ?? "50% 50%"}`);

  const on = { ink: "#ffffff", soft: "#ffffff", door: brand.dark.accent, bg: brand.dark.paper };
  return {
    SIZES, mark, arcade, shade, grounds, display, text, arches,

    /** ev: fotoğraf bütün alanı kaplar, adı gökyüzüne yazılır */
    ev: (d, [w, h], story) => root(w, h, on, full(d.photo, d.pos) + fade(true, h * 0.62) + fade(false, h * 0.26)
      + `<div style="position: absolute; left: ${M}px; right: ${M}px; top: ${story ? 270 : M}px; display: flex; flex-direction: column; gap: 20px; color: #ffffff">${h1(story ? 128 : 116, d.title)}${p(on, d.text)}</div>` + sign(on, d.place, story ? 340 : M)),

    /** kemer: fotoğraf logonun kemerlerinden görünür */
    kemer: (d, [w, h], story) => {
      const c = g(d.ground), top = story ? 270 : M, ah = story ? 820 : 760;
      return root(w, h, c, arcade(d.photo, M, top, IN, ah, d.pos ?? "50% 50%", d.zoom)
        + `<div style="position: absolute; left: ${M}px; right: ${M}px; top: ${top + ah + 50}px; display: flex; flex-direction: column; gap: 20px">${h1(story ? 100 : 88, d.title)}${p(c, d.text)}</div>` + sign(c, d.place, story ? 340 : M));
    },

    /** soz: yalnız yazı ve kemerlerin gölgesi */
    soz: (d, [w, h], story) => {
      const c = g(d.ground);
      return root(w, h, c, shade(c, w, h)
        + `<div style="position: absolute; left: ${M}px; right: ${M}px; top: ${story ? 270 : M}px; display: flex; flex-direction: column; gap: 40px">${h1(132, d.title)}${p(c, d.text, "font-size: 40px; max-width: 760px")}</div>` + sign(c, d.place, story ? 340 : M));
    },

    /** kunye: üstte fotoğraf, altta ad ve en çok üç bilgi ya da bir cümle */
    kunye: (d, [w, h]) => {
      const c = g(d.ground);
      const facts = d.facts ? `<div style="display: flex; gap: 56px">${d.facts.map(([n, l]) => `<div style="display: flex; align-items: baseline; gap: 14px"><div style="${display}; font-size: 64px; line-height: 1">${n}</div><div style="${text}; font-size: 32px; color: ${c.soft}">${l}</div></div>`).join("")}</div>` : "";
      return root(w, h, c, `<div style="position: absolute; left: 0; top: 0; width: ${w}px; height: 850px; overflow: hidden">${full(d.photo, d.pos)}</div>`
        + `<div style="position: absolute; left: ${M}px; right: ${M}px; top: 906px; display: flex; flex-direction: column; gap: 26px">${h1(88, d.title)}${facts}${p(c, d.text)}</div>` + sign(c, d.place));
    },

    /** once: aynı yerin iki hali */
    once: (d, [w, h]) => {
      const c = g(d.ground), ph = 500;
      const half = (src, pos, top, label) => `<div style="position: absolute; left: 0; top: ${top}px; width: ${w}px; height: ${ph}px; overflow: hidden">${full(src, pos)}<div style="position: absolute; left: ${M}px; top: 44px; ${text}; font-size: 34px; line-height: 1; font-weight: 500; color: #1d2326">${label}</div></div>`;
      return root(w, h, c, half(d.photo, d.pos, 0, d.labels[0]) + half(d.photo2, d.pos2, ph + 8, d.labels[1])
        + `<div style="position: absolute; left: ${M}px; right: ${M}px; top: 1066px">${h1(88, d.title)}</div>` + sign(c, d.place));
    },

    /** marka tek sayfada */
    marka: (d) => {
      const c = g("kirec"), head = (t) => `<h2 style="margin: 0; ${display}; font-size: 52px; line-height: 1.1">${t}</h2>`;
      const tone = (name, label) => { const t = g(name); return `<div style="flex: 1; height: 300px; box-sizing: border-box; padding: 32px; display: flex; flex-direction: column; justify-content: space-between; background: ${t.bg}; color: ${t.ink}; border: 1px solid ${c.line}"><div style="${display}; font-size: 48px; line-height: 1">${label}</div><div style="${text}; font-size: 28px">${t.bg.toUpperCase()}</div></div>`; };
      return root(1920, 1340, c, `<div style="position: absolute; left: 100px; top: 100px; right: 100px; display: flex; flex-direction: column; gap: 84px">
<div style="display: flex; align-items: center; gap: 48px">${mark(190, c.ink, c.door)}<div style="${display}; font-size: 168px; line-height: 1">${brand.word}</div></div>
<div style="display: flex; gap: 24px">${[["kirec", "Kireç"], ["golge", "Gölge"], ["kiremit", "Kiremit"]].map(([a, b]) => tone(a, b)).join("")}</div>
<div style="display: flex; gap: 100px"><div style="flex: 1; display: flex; flex-direction: column; gap: 20px"><div style="${display}; font-size: 132px; line-height: 1">${d.sample}</div>${p(c, d.type, "font-size: 32px")}</div><div style="flex: 1; display: flex; flex-direction: column; gap: 24px">${head(d.rulesTitle)}${d.rules.map((x) => `<div style="${text}; font-size: 32px; line-height: 1.4; border-top: 1px solid ${c.line}; padding-top: 20px">${x}</div>`).join("")}</div></div></div>`);
    },
    /** paylaşımların altına yazılacak metinler */
    yazilar: (list) => {
      const c = g("kirec");
      return root(1920, 1270, c, `<div style="position: absolute; left: 100px; top: 100px; right: 100px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 70px 64px">${list.map((x) => `<div style="display: flex; flex-direction: column; gap: 18px; border-top: 1px solid ${c.line}; padding-top: 24px"><h2 style="margin: 0; ${display}; font-size: 40px; line-height: 1.15">${x.title}</h2><div style="${text}; font-size: 27px; line-height: 1.5; color: ${c.soft}; white-space: pre-line">${x.caption}</div></div>`).join("")}</div>`);
    },

    /* hesap ve basılı işler */
    profil: () => { const c = g("golge"); return root(1080, 1080, c, `<div style="position: absolute; left: 0; top: 0; width: 1080px; height: 1080px; display: flex; align-items: center; justify-content: center">${mark(330, c.ink, c.door)}</div>`); },
    kapak: (d) => { const c = g(d.ground); return root(1080, 1080, c, `<div style="position: absolute; left: 330px; top: 260px; width: 420px; height: 560px; overflow: hidden; border-radius: 210px 210px 0 0">${img(d.photo, `position: absolute; left: 0; top: 0; width: 420px; height: 560px; object-fit: cover; object-position: ${d.pos}; transform: scale(${d.zoom ?? 1}); transform-origin: ${d.pos}`)}</div>`); },
    kart: () => { const c = g("golge"); return root(1004, 650, c, shade(c, 1004, 650) + `<div style="position: absolute; left: 76px; top: 76px">${mark(150, c.ink, c.door)}</div><div style="position: absolute; left: 76px; bottom: 66px; ${display}; font-size: 62px; line-height: 1.1">${brand.name}</div>`); },
    kartArka: (d) => { const c = g("kirec"); return root(1004, 650, c, `<div style="position: absolute; left: 76px; top: 70px; display: flex; flex-direction: column; gap: 12px"><div style="${display}; font-size: 64px; line-height: 1.1">${d.name}</div><div style="${text}; font-size: 32px; color: ${c.soft}">${d.role}</div></div><div style="position: absolute; left: 76px; bottom: 70px; ${text}; font-size: 32px; line-height: 1.55">${d.lines.join("<br>")}</div><div style="position: absolute; right: 76px; bottom: 76px">${mark(84, c.ink, c.door)}</div>`); },
    dosya: (d) => { const c = g("kirec"); return root(1240, 1754, c, arcade(d.photo, 100, 100, 1040, 900, d.pos)
      + `<div style="position: absolute; left: 100px; right: 100px; top: 1080px; display: flex; flex-direction: column; gap: 28px">${h1(132, d.title)}${p(c, d.text, "font-size: 38px")}</div><div style="position: absolute; left: 100px; right: 100px; bottom: 100px; display: flex; align-items: center; gap: 22px">${mark(60, c.ink, c.door)}<div style="${display}; font-size: 52px; line-height: 60px">${brand.name}</div></div>`); },
  };
}
