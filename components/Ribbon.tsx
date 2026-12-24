"use client";
import { useId, useRef } from "react";
import { calm, gsap, ScrollTrigger, useGSAP } from "@/lib/motion";

const CURVE = "M-240 520C120 270 560 118 980 112C1220 109 1440 140 1700 206", LENGTH = 2080, SPEED = 75;

/** The border between two sections: a curved ribbon over the end of the one above, with the colour of the one below under it. It unrolls from the right when it comes into view, with a line of text running along it. */
export function Ribbon({ phrases }: { phrases: string[] }) {
  const root = useRef<HTMLDivElement>(null), id = useId().replace(/\W/g, "");
  const unit = phrases.map((p) => `${p}\u2002•\u2002`).join("");
  useGSAP(() => {
    if (calm()) return;
    const q = gsap.utils.selector(root), group = q("g")[0], tp = q("textPath")[0], one = q("tspan")[0] as unknown as SVGTSpanElement;
    let run: gsap.core.Tween | undefined, seen = false, gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      const w = one.getComputedTextLength();
      run = gsap.fromTo(tp, { attr: { startOffset: 0 } }, { attr: { startOffset: -w }, duration: w / SPEED, ease: "none", repeat: -1, paused: !seen });
    });
    ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => { seen = s.isActive; if (seen) run?.play(); else run?.pause(); } });
    // From 1 to 2, not from -1 to 0: the same drawing, but Safari ignores the minus sign.
    gsap.fromTo(q("mask path"), { strokeDashoffset: 1 }, {
      strokeDashoffset: 2, duration: 1.3, ease: "power2.out",
      scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      onComplete: () => group.removeAttribute("mask"),
    });
    return () => { gone = true; run?.kill(); };
  }, { scope: root });
  return (
    <div ref={root} className="ribbon" aria-hidden>
      <svg viewBox="0 0 1440 480">
        <defs>
          <path id={`c${id}`} d={CURVE} />
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="-300" y="-100" width="2100" height="800"><path d={CURVE} pathLength={1} /></mask>
        </defs>
        <path className="ribbon-below" d={`${CURVE}V600H-240Z`} />
        <g mask={`url(#m${id})`}>
          <path className="ribbon-band" d={CURVE} />
          <text dy=".35em"><textPath href={`#c${id}`} startOffset={0}>
            {Array.from({ length: Math.ceil(LENGTH / (unit.length * 34)) + 2 }, (_, i) => <tspan key={i}>{unit}</tspan>)}
          </textPath></text>
        </g>
      </svg>
    </div>
  );
}
