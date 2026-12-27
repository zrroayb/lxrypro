import { site } from "@/site.config";

const { colors, fonts } = site;
export const fontFaces = fonts.files
  .map((f) => `@font-face{font-family:"${f.family}";src:url(${f.src}) format("woff2");font-weight:${f.weight};font-stretch:${f.stretch};font-display:swap;unicode-range:${f.range}}`)
  .join("");
const vars = (c: Record<string, string>) => Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";");
export const themeVars = `:root{${vars(colors.night)}}[data-mode=day]{${vars(colors.day)}}:root{--display:${fonts.display.family};--display-weight:${fonts.display.weight};--display-stretch:${fonts.display.stretch};--display-spacing:${fonts.display.spacing};--text:${fonts.text.family};--text-weight:${fonts.text.weight}}`;

/** runs before the first paint: the chosen mode (day or night) and whether this device gets the motion ("live") */
export const HEAD = `(function(d,n){d.classList.add('js');try{var m=localStorage.getItem('mode');if(m==='day'||m==='night')d.dataset.mode=m}catch(e){}if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.createImageBitmap&&!(n.connection&&n.connection.saveData)&&!(n.deviceMemory&&n.deviceMemory<3)&&!(n.hardwareConcurrency&&n.hardwareConcurrency<3))d.classList.add('live')})(document.documentElement,navigator)`;
