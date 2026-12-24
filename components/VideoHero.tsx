"use client";
import { useEffect, useRef, useState } from "react";
import { calm, gsap, useGSAP } from "@/lib/motion";
import { Rise } from "./Rise";

export function VideoHero() {
  const root = useRef<HTMLElement>(null), ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    // Not autoplay in the markup: visitors who ask for less motion get the still.
    if (!calm()) ref.current?.play().catch(() => {});
  }, []);
  // Scrolling away: the film moves closer and goes to black.
  useGSAP(() => {
    if (calm()) return;
    gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
      .fromTo(".film-zoom", { scale: 1 }, { scale: 1.6 }, 0)
      .fromTo(".film-shade", { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0);
  }, { scope: root });
  const toggle = () => { const v = ref.current; if (v?.paused) v.play().catch(() => {}); else v?.pause(); };
  return (
    <section className="film" ref={root}>
      <div className="film-zoom">
        <video ref={ref} muted loop playsInline preload="auto" poster="/video/hero.jpg" aria-hidden onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
          <source src="/video/hero-mobile.mp4" type="video/mp4" media="(max-width: 700px) and (orientation: portrait)" />
          <source src="/video/hero.mp4" type="video/mp4" />
        </video>
      </div>
      <h1 className="film-line"><Rise text="Bicycles built to explore" /></h1>
      <button className="film-toggle" onClick={toggle}>{playing ? "Pause video" : "Play video"}</button>
      <div className="film-shade" />
    </section>
  );
}
