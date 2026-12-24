"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, calm } from "@/lib/motion";
import { setCartOpen } from "@/lib/cart";
import { pathFor, screenScribble } from "./Ink";

/** Smooth scroll plus the page change: a marker scribbles across until the screen is covered. */
export function Shell() {
  const router = useRouter(), pathname = usePathname();
  const line = useRef<SVGPathElement>(null), wrap = useRef<HTMLDivElement>(null);
  const lenis = useRef<Lenis | null>(null), leaving = useRef(false);

  useEffect(() => {
    if (calm()) return;
    const l = (lenis.current = new Lenis({ lerp: 0.11, anchors: true }));
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || /\.\w+$/.test(a.pathname)) return;
      if (a.pathname === location.pathname) { setCartOpen(false); return; }
      if (calm()) { setCartOpen(false); return; }
      e.preventDefault();
      if (leaving.current) return;
      leaving.current = true;
      const href = a.pathname + a.search + a.hash;
      router.prefetch(href);
      setCartOpen(false);
      const { viewBox, d } = screenScribble();
      line.current!.ownerSVGElement!.setAttribute("viewBox", viewBox); line.current!.setAttribute("d", d);
      gsap.set(wrap.current, { autoAlpha: 1 });
      gsap.fromTo(line.current, { strokeDashoffset: 1, strokeWidth: 0 }, { strokeDashoffset: 0, strokeWidth: 42, duration: 0.8, ease: "power1.inOut", onComplete: () => router.push(href) });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    if (!leaving.current) return;
    leaving.current = false;
    if (!location.hash) { lenis.current?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
    // From 3 to 2 is the same as from 0 to -1 (the dash repeats every 3), but Safari ignores the minus sign.
    gsap.fromTo(line.current, { strokeDashoffset: 3, strokeWidth: 42 }, { strokeDashoffset: 2, strokeWidth: 0, duration: 0.8, delay: 0.08, ease: "power1.inOut", onComplete: () => { gsap.set(wrap.current, { autoAlpha: 0 }); ScrollTrigger.refresh(); } });
  }, [pathname]);

  return (
    <div ref={wrap} className="wipe" aria-hidden>
      <svg viewBox="0 0 75 36" preserveAspectRatio="xMidYMid slice">
        <path ref={line} pathLength={1} d={pathFor(1)} />
      </svg>
    </div>
  );
}
