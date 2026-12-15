"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { startMotion } from "@/lib/motion/engine";

/** Runs the shared motion engine (lib/motion/engine.ts) for each page. */
export default function Motion() {
  const pathname = usePathname();
  useEffect(() => startMotion({ gsap, ScrollTrigger, Lenis }), [pathname]);
  return null;
}
