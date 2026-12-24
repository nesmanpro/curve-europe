"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// GSAP rounds px values to whole numbers by default. Our lines are drawn with a dash offset
// that goes from 1 to 0, so rounding would make every stroke jump instead of being drawn.
gsap.defaults({ autoRound: false });
export { gsap, ScrollTrigger, SplitText, useGSAP };
/** Heavy set-up waits for the opening to finish (or for the first scroll), so the logo never stutters. Returns a cancel function. */
export function afterIntro(run: () => void) {
  if (!document.querySelector(".header[data-intro=true]") || window.scrollY > 40 || calm()) { run(); return () => {}; }
  let done = false;
  const go = () => { if (!done) { stop(); run(); } };
  const onScroll = () => { if (window.scrollY > 150) go(); };
  const timer = setTimeout(go, 2700);
  const stop = () => { done = true; clearTimeout(timer); window.removeEventListener("scroll", onScroll); };
  window.addEventListener("scroll", onScroll, { passive: true });
  return stop;
}
export const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
