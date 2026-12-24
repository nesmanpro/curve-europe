"use client";
import { useEffect, useRef } from "react";
import { calm, gsap } from "@/lib/motion";

const W = 75, H = 36, PEN = 30;
/** One marker scribble, 75 x 36. Wider buttons get several in a row. */
const scribble = [
  [0, 21.56, 6.57, 2.85, 15.48, 4.45], [25.77, 6.3, 5.66, 21.35, 12.5, 29.19], [22.92, 41.15, 29.39, -7.93, 42.46, 1.12],
  [53.32, 8.64, 27.18, 26.76, 37.7, 34.75], [50.75, 44.66, 58.07, -7.93, 67.26, 5.6], [72.46, 13.24, 57.96, 30.37, 67.26, 30.37], [70.83, 30.37, 75, 19.75, 75, 19.75],
];
export const pathFor = (n: number) =>
  "M0 21.56" + Array.from({ length: n }, (_, k) => scribble.map((c) => "C" + c.map((v, i) => (i % 2 ? v : v + k * W)).join(" ")).join("")).join("");

/** The same scribble for a whole screen, turned on its side when the screen is upright, so the stroke never has to be squeezed. */
export function screenScribble() {
  if (innerWidth >= innerHeight) return { viewBox: `0 0 ${W} ${H}`, d: pathFor(1) };
  const turned = scribble.map((c) => "C" + c.map((_, i) => c[i ^ 1]).join(" ")).join("");
  return { viewBox: `0 0 ${H} ${W}`, d: `M21.56 0${turned}` };
}

/** Put inside a button or link: on hover a marker zigzags across until it is filled. Always the accent colour; see "Buttons" in globals.css. */
export function Ink() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current!, path = svg.firstElementChild as SVGPathElement, host = svg.parentElement as HTMLElement;
    let tl: gsap.core.Timeline | undefined, turns = 0;
    const count = () => Math.max(1, Math.round(host.offsetWidth / (host.offsetHeight || 1) / (W / H)));
    // The label changes colour as the marker crosses it, in and out. Set ahead of the hover, which reads it at once.
    const time = () => {
      const n = count();
      host.style.setProperty("--ink-in", `${0.18 + 0.04 * (n - 1)}s`);
      host.style.setProperty("--ink-out", `${0.1 + 0.03 * (n - 1)}s`);
    };
    const size = new ResizeObserver(time);
    size.observe(host);
    const fill = () => {
      if ((host as HTMLButtonElement).disabled) return;
      const n = count();
      if (n !== turns) {
        turns = n; tl?.kill();
        svg.setAttribute("viewBox", `0 0 ${n * W} ${H}`);
        path.setAttribute("d", pathFor(n));
        const duration = 0.5 + 0.06 * (n - 1);
        tl = gsap.timeline({ paused: true }).fromTo(path, { strokeDashoffset: 1, strokeWidth: 0 }, { strokeDashoffset: 0, strokeWidth: PEN, duration, ease: "power1.inOut" });
      }
      if (calm()) tl!.progress(1).pause(); else tl!.timeScale(1).play();
    };
    const clear = () => { if (calm()) tl?.progress(0).pause(); else tl?.timeScale(1.4).reverse(); };
    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") fill(); };
    const leave = () => { if (!host.matches(":focus-visible")) clear(); };
    const focus = () => { if (host.matches(":focus-visible")) fill(); };
    const blur = () => { if (!host.matches(":hover")) clear(); };
    host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave);
    host.addEventListener("focus", focus); host.addEventListener("blur", blur);
    return () => {
      size.disconnect(); tl?.kill();
      host.removeEventListener("pointerenter", enter); host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focus", focus); host.removeEventListener("blur", blur);
    };
  }, []);
  return <svg ref={ref} className="inking" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden><path d="" pathLength={1} /></svg>;
}
