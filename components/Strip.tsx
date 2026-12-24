"use client";
import { useRef } from "react";
import { calm, gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import type { Clip } from "@/lib/social";

const SPEED = 90; // px per second when nobody scrolls

/** Endless strip of photos and videos. It follows the direction of the scroll, speeds up with it, and the one in the middle sits back a little. */
export function Strip({ clips, label }: { clips: Clip[]; label: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const track = root.current!.firstElementChild as HTMLElement, slides = [...track.children] as HTMLElement[], videos = gsap.utils.toArray<HTMLVideoElement>("video", root.current);
    if (calm()) { videos.forEach((v) => { v.controls = true; }); return; }
    let step = 0, half = 0, x = 0, dir = -1, want = -1, boost = 0;
    const measure = () => { step = slides[1].offsetLeft - slides[0].offsetLeft; half = slides[0].offsetWidth / 2; };
    measure();
    const place = slides.map((s) => gsap.quickSetter(s, "scale")), move = gsap.quickSetter(track, "x", "px");
    const tick = (_: number, ms: number) => {
      const k = Math.min(ms, 50) / 16.7, loop = step * clips.length;
      dir += (want - dir) * (1 - 0.94 ** k); boost *= 0.92 ** k;
      x = gsap.utils.wrap(-loop, 0, x + (SPEED / 60) * dir * k + boost * k);
      move(x);
      const mid = innerWidth / 2;
      slides.forEach((_s, i) => place[i](0.95 + 0.05 * Math.min(1, Math.abs(x + i * step + half - mid) / (innerWidth * 0.45))));
    };
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onUpdate: (s) => { want = s.direction === 1 ? -1 : 1; boost = Math.min(Math.abs(s.getVelocity()) / 220, 10) * want; },
      onToggle: (s) => run(s.isActive),
    });
    let on = false;
    const run = (go: boolean) => {
      if (go === on) return; on = go;
      if (go) gsap.ticker.add(tick); else gsap.ticker.remove(tick);
      videos.forEach((v) => { if (go) v.play().catch(() => {}); else v.pause(); });
    };
    run(st.isActive);
    const size = new ResizeObserver(measure);
    size.observe(slides[0]);
    return () => { size.disconnect(); gsap.ticker.remove(tick); };
  }, { scope: root });
  if (!clips.length) return null;
  // Enough copies to cover a very wide screen plus the one leaving on the left.
  const all = Array.from({ length: Math.max(2, Math.ceil(10 / clips.length) + 1) }, () => clips).flat();
  return (
    <section ref={root} className="strip" aria-label={label}>
      <ul>
        {all.map((c, i) => (
          <li key={i} aria-hidden={i >= clips.length || undefined}>
            {c.poster
              ? <video src={c.src} poster={c.poster} muted loop playsInline preload="none" tabIndex={-1} />
              // eslint-disable-next-line @next/next/no-img-element
              : <img src={c.src} alt="" loading="lazy" decoding="async" />}
          </li>
        ))}
      </ul>
    </section>
  );
}
