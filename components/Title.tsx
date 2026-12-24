"use client";
import { useRef } from "react";
import { calm, gsap, SplitText, useGSAP } from "@/lib/motion";

/** Once in view, the letters climb from under their line one after another, a touch too far, and settle. Each line starts a beat after the one above. `before` runs with the real font in and the text still whole. */
export function useLetters(ref: React.RefObject<HTMLElement | null>, before?: (el: HTMLElement) => void) {
  useGSAP(() => {
    const el = ref.current!;
    let live = true, seen = false, split: SplitText | undefined, tl: gsap.core.Timeline | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect(); seen = true;
      // Arriving from another page, wait for the marker to clear.
      gsap.delayedCall(document.querySelector<HTMLElement>(".wipe")?.style.visibility === "inherit" ? 0.45 : 0, () => { if (live) tl?.play(); });
    }, { rootMargin: "0px 0px -10% 0px" });
    document.fonts.ready.then(() => {
      if (!live) return;
      before?.(el);
      if (calm()) return;
      split = SplitText.create(el.querySelectorAll(".title-line"), {
        type: "lines,words,chars", mask: "lines", linesClass: "rise-line", aria: "hidden", autoSplit: true,
        onSplit: (s) => {
          tl = gsap.timeline({ paused: !seen });
          s.lines.forEach((line, i) => {
            const chars = s.chars.filter((c) => line.contains(c));
            tl!.fromTo(chars, { yPercent: 135 }, { yPercent: 0, duration: 0.65, stagger: 0.03, ease: "back.out(1.7)" }, i * 0.2)
              .fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.03, ease: "power1.out" }, i * 0.2);
          });
          return tl;
        },
      });
      el.style.visibility = "visible";
      io.observe(el);
    });
    return () => { live = false; io.disconnect(); tl?.kill(); split?.revert(); };
  }, { scope: ref });
}

type Props = { as?: "h1" | "h2" | "h3"; text: string | string[]; className?: string };
// SplitText takes the text over, so another text is another heading for React.
export function Title(props: Props) { return <Heading key={[props.text].flat().join("|")} {...props} />; }
function Heading({ as: Tag = "h2", text, className = "" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null), lines = [text].flat();
  useLetters(ref);
  return <Tag ref={ref} className={`rising ${className}`} aria-label={lines.join(" ")}>{lines.map((l) => <span key={l} className="title-line">{l}</span>)}</Tag>;
}
