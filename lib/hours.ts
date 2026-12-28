import { site } from "@/site.config";

/** The four times of the day, in order. Morning and noon are light pages, evening and night dark ones. */
export const hours = ["morning", "noon", "evening", "night"] as const;
export type Hour = (typeof hours)[number];
export const modeOf = (hour: Hour) => (hour === "morning" || hour === "noon" ? "day" : "night");
/** the time of the day on the visitor's own clock; before the first one begins it is still night */
export const hourNow = (): Hour => {
  const h = new Date().getHours();
  return [...hours].reverse().find((x) => h >= site.hours[x]) ?? "night";
};
