"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, calm } from "@/lib/motion";
import { Wide } from "./Wide";

/** The line picks up the gravel road in the photo, crests the hill and carries on, with the marker of a GPS track at its tip. */
export function ExpeditionScene({ as = "h2", children }: { as?: "h1" | "h2"; children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null), line = useRef<SVGPathElement>(null), dot = useRef<SVGCircleElement>(null);
  useGSAP(() => {
    const path = line.current!, total = path.getTotalLength(), at = { p: calm() ? 1 : 0 };
    let end = 1;
    // The photo is cropped to the screen: the track ends where its marker still shows whole.
    const measure = () => {
      const m = path.getScreenCTM();
      if (!m) return;
      const right = (ref.current!.getBoundingClientRect().right - m.e) / m.a - 70;
      end = 1;
      while (end > 0.5 && path.getPointAtLength(end * total).x > right) end -= 0.004;
      paint();
    };
    const paint = () => {
      const p = at.p * end, { x, y } = path.getPointAtLength(p * total);
      path.style.strokeDashoffset = `${1 - p}`;
      dot.current!.setAttribute("cx", `${x}`); dot.current!.setAttribute("cy", `${y}`);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current!);
    if (!calm()) {
      if (as === "h1") gsap.to(at, { p: 1, duration: 3.2, delay: 0.5, ease: "power1.inOut", onUpdate: paint });
      else gsap.to(at, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: ref.current, start: "top 55%", end: "bottom 85%", scrub: 0.8 } });
    }
    return () => ro.disconnect();
  }, { scope: ref });
  return (
    <section ref={ref} className="exped">
      <Image src="https://curvecycling.eu/cdn/shop/files/Curve_Malaga_Grand_Opening_Weekend-84.jpg" alt="Riders on a gravel road above the Mediterranean" fill sizes="100vw" priority={as === "h1"} />
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path ref={line} className="trail" pathLength={1} d="M-40 610C130 560 330 620 440 580C530 545 520 430 430 440C350 450 340 545 410 600C450 632 510 640 575 664C690 700 800 700 900 722C1010 752 1120 782 1230 798" />
        <circle ref={dot} r="11" cx="-60" cy="610" />
      </svg>
      <div className="exped-text">
        <Wide as={as} lines={["Malaga Gravel", "Expedition"]} max={11} />
        {children}
      </div>
    </section>
  );
}
