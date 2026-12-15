"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { startMotion } from "@/lib/motion/engine";

// three.js only loads when the map comes near
const loadMap = () => import("@/lib/map/scene");

/**
 * Runs the shared motion engine (lib/motion/engine.ts) for each page.
 * Internal links are plain <a> elements, so each page is a full load: the engine wraps pinned
 * sections and reorders portfolio cards, which a client-side route change could not unmount.
 */
export default function Motion() {
  const pathname = usePathname();
  useEffect(() => startMotion({ gsap, ScrollTrigger, Lenis, loadMap }), [pathname]);
  return null;
}
