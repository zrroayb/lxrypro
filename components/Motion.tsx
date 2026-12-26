"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { startMotion } from "@/lib/motion/engine";

/** Internal links are plain <a> elements, so every page is a full load and starts its own motion. */
export default function Motion() {
  useEffect(() => startMotion({ gsap, ScrollTrigger, Lenis }), []);
  return null;
}
