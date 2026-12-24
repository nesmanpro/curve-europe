"use client";
import { useRef } from "react";
import { calm, gsap, useGSAP } from "@/lib/motion";

const SPAN = 82, WAVE = 13; // timeline units for the whole text to start, and for one letter to go from pale to black: about 15 letters at once

/** Index of the last letter a chip covers, or undefined when it lies outside the text (small screens). */
function litBy(chip: HTMLElement, chars: HTMLElement[]) {
  const box = chip.parentElement!.parentElement!.getBoundingClientRect();
  const x = chip.offsetLeft, y = chip.offsetTop, w = chip.offsetWidth / 2, h = chip.offsetHeight / 2; // centred on its left/top
  const hits = chars.flatMap((c, i) => {
    const r = c.getBoundingClientRect(), cx = r.left + r.width / 2 - box.left, top = r.top - box.top;
    return Math.abs(cx - x) < w && top < y + h && top + r.height > y - h ? [i] : [];
  });
  return hits.length ? hits[hits.length - 1] : undefined;
}

/** Text that stays put while the scroll lights it up letter by letter: faint, then dark yellow, bright yellow and orange while a little crooked, then almost black and settled. Each chip sprouts from the text as soon as the words around it are lit, and goes back in when scrolling up. */
export function Statement({ title, text, chips }: { title: string; text: string; chips: string[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP((ctx) => {
    if (calm()) return;
    const chars = gsap.utils.toArray<HTMLElement>(".statement i"), chipEls = gsap.utils.toArray<HTMLElement>(".statement li");
    let live = true;
    gsap.set(chipEls, { autoAlpha: 0 });
    const build = () => {
      const css = getComputedStyle(root.current!), shades = ["--accent", "--lit-1", "--lit-2", "--lit-3", "--lit-4", "--ink"].map((v) => css.getPropertyValue(v).trim());
      const buds = chipEls.map((el, i) => ({
        at: (litBy(el, chars) ?? (chars.length * (i + 1)) / chipEls.length - 1) / chars.length * SPAN + WAVE * 0.8,
        open: gsap.timeline({ paused: true })
          .fromTo(el, { scale: 0, rotation: i % 2 ? -22 : 22, yPercent: 45, transformOrigin: "50% 100%" }, { scale: 1, rotation: parseFloat(getComputedStyle(el).getPropertyValue("--tilt")), yPercent: 0, duration: 0.85, ease: "back.out(1.9)" }, 0)
          .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: "power1.out" }, 0),
      }));
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.8 },
        onUpdate: () => buds.forEach(({ at, open }) => { if (tl.time() >= at) open.timeScale(1).play(); else open.timeScale(1.8).reverse(); }),
      });
      chars.forEach((c, i) => {
        const at = (i / chars.length) * SPAN, step = WAVE / 5;
        tl.to(c, { keyframes: { color: shades, easeEach: "none" }, duration: WAVE, ease: "none" }, at)
          .to(c, { opacity: 1, duration: step, ease: "none" }, at)
          .to(c, { scale: 1.12, rotation: gsap.utils.random(-4, 4), duration: step * 2, ease: "power1.out" }, at)
          .to(c, { scale: 1, rotation: 0, duration: step * 2.5, ease: "power1.inOut" }, at + step * 2.5);
      });
      tl.to({}, { duration: 11 }); // a moment to read it whole
    };
    document.fonts.ready.then(() => { if (live) ctx.add(build); }); // the chips' moments depend on where the lines break
    return () => { live = false; };
  }, { scope: root });
  return (
    <section ref={root} className="statement">
      <div className="statement-stage">
        <h2>{title}</h2>
        <div className="statement-text">
        <p>
          <span className="sr-only">{text}</span>
          <span aria-hidden>{text.split(" ").map((w, i) => <span key={i}><b>{[...w].map((c, k) => <i key={k}>{c}</i>)}</b>{" "}</span>)}</span>
        </p>
        <ul>{chips.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
