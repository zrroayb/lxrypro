import type { MetadataRoute } from "next";
import { site } from "@/site.config";

export const dynamic = "force-static";
/** Crawling stays allowed while the site is noindex: search engines must be able to read that tag. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(site.indexable ? { sitemap: new URL("/sitemap.xml", site.url).href } : {}) };
}
