import { site } from "@/site.config";

const { colors, fonts } = site;
export const fontFaces = fonts.files
  .map((f) => `@font-face{font-family:"${f.family}";src:url(${f.src}) format("woff2");font-weight:${f.weight};font-stretch:${f.stretch};font-display:swap;unicode-range:${f.range}}`)
  .join("");
export const themeVars = `:root{${Object.entries(colors).map(([k, v]) => `--${k}:${v}`).join(";")};--display:${fonts.display.family};--display-weight:${fonts.display.weight};--display-stretch:${fonts.display.stretch};--display-spacing:${fonts.display.spacing};--text:${fonts.text.family};--text-weight:${fonts.text.weight}}`;
