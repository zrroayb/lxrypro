import { hours } from "./hours";
import { site } from "@/site.config";

const { colors, fonts } = site;
export const fontFaces = fonts.files
  .map((f) => `@font-face{font-family:"${f.family}";src:url(${f.src}) format("woff2");font-weight:${f.weight};font-stretch:${f.stretch};font-display:swap;unicode-range:${f.range}}`)
  .join("");
const vars = (c: Record<string, string>) => Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";");
export const themeVars = `${hours.map((h) => `[data-hour=${h}]{${vars(colors[h])}}`).join("")}:root{--display:${fonts.display.family};--display-weight:${fonts.display.weight};--display-stretch:${fonts.display.stretch};--display-spacing:${fonts.display.spacing};--text:${fonts.text.family};--text-weight:${fonts.text.weight}}`;

/** runs before the first paint: the time of the day (the chosen one, else by the clock; lib/hours.ts) and whether this device gets the motion ("live") */
export const HEAD = `(function(d,n){d.classList.add('js');var o=${JSON.stringify(site.hours)},h=new Date().getHours(),t='night',k;for(k in o)if(h>=o[k])t=k;try{k=localStorage.getItem('hour');if(k in o)t=k}catch(e){}d.dataset.hour=t;d.dataset.mode=t==='morning'||t==='noon'?'day':'night';if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.createImageBitmap&&!(n.connection&&n.connection.saveData)&&!(n.deviceMemory&&n.deviceMemory<3)&&!(n.hardwareConcurrency&&n.hardwareConcurrency<3))d.classList.add('live')})(document.documentElement,navigator)`;
