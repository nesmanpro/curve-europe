"use client";
import { useRef, useState } from "react";
import type { Track } from "@/lib/gpx";
import type { TerrainScene } from "@/lib/terrain-scene";
import { gsap, ScrollTrigger, useGSAP, calm, afterIntro } from "@/lib/motion";
import { planPath, profile } from "@/lib/track-shape";
import { Wide } from "./Wide";
import { Ink } from "./Ink";

const notes = [
  { from: 0, to: 0.13, text: "Starting and finishing from Recyclo bike cafe." },
  { from: 0.19, to: 0.4, text: "Expect mixed surfaces, bike paths, short climbs, fun descents, gentle gravel." },
  { from: 0.46, to: 0.64, text: "It's a social loop where we ride together (no drop)." },
  { from: 0.7, to: 0.85, text: "Feel free to drop into Casa Curve for a complimentary coffee!" },
  { from: 0.89, to: 1.01, text: "When we finish, it's time for burgers and beers!" },
];
const IN = 0.13, OUT = 0.9;
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));

export function RouteRide({ track }: { track: Track }) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), marker = useRef<HTMLDivElement>(null);
  const kmEl = useRef<HTMLElement>(null), upEl = useRef<HTMLElement>(null), ink = useRef<SVGSVGElement>(null);
  const [note, setNote] = useState(-1), [failed, setFailed] = useState(false);
  const shape = profile(track.points, 1200, 130, 8);

  useGSAP(() => {
    const still = calm();
    let scene: TerrainScene | undefined, gone = false, p = 0;
    const intro = { t: still ? 1 : 0 };
    const last = track.points.length - 1;

    const apply = () => {
      const ride = ramp(p, IN, OUT), arrive = ramp(p, 0.015, IN), leave = ramp(p, OUT, 0.985);
      scene?.set({
        chase: Math.min(arrive, 1 - leave),
        progress: ride,
        draw: p < IN ? intro.t * (1 - ramp(p, 0.01, 0.08)) : ride,
        orbit: (1 - intro.t) * -0.7 + leave * 0.5,
      });
      // One clock for scene and overlays, so nothing overlaps at any scroll speed.
      if (!still) {
        const title = ramp(p, 0.01, 0.08), end = ramp(p, 0.95, 0.985);
        gsap.set(".hero-title", { yPercent: -45 * title, autoAlpha: 1 - title });
        gsap.set(".hero-hud", { autoAlpha: Math.min(ramp(p, 0.09, IN), 1 - ramp(p, 0.9, 0.94)) });
        gsap.set(".hero-end", { autoAlpha: end, y: 30 * (1 - end) });
      }
      setNote(p < IN * 0.8 || p > 0.94 ? -1 : notes.findIndex((n) => ride >= n.from && ride < n.to));
    };

    const cancel = afterIntro(() => import("@/lib/terrain-scene").then(async ({ TerrainScene }) => {
      if (gone || !canvas.current) return;
      scene = new TerrainScene(canvas.current);
      scene.offset.y = 0.16;
      if (still && innerWidth > 900) scene.offset.x = 0.2;
      scene.onFrame = (m, v) => {
        const i = Math.round(v.progress * last), pt = track.points[i];
        if (marker.current) { marker.current.style.transform = `translate(${m.x}px,${m.y}px)`; marker.current.style.opacity = m.visible ? "1" : "0"; }
        if (kmEl.current) kmEl.current.textContent = pt[3].toFixed(1);
        if (upEl.current) upEl.current.textContent = String(Math.round(pt[2]));
        if (ink.current) ink.current.style.clipPath = `inset(-20px ${(1 - v.progress) * 100}% 0 0)`;
      };
      await scene.init(track.points);
      if (gone) return;
      apply(); scene.set({}, true);
      gsap.to(canvas.current, { opacity: 1, duration: 0.6 });
      if (!still) ScrollTrigger.create({ trigger: root.current, start: "top 45%", once: true, onEnter: () => gsap.to(intro, { t: 1, duration: 2.2, ease: "power2.inOut", onUpdate: apply }) });
    }).catch(() => setFailed(true)));

    if (!still) {
      ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", onUpdate: (s) => { p = s.progress; apply(); } });
    }
    return () => { gone = true; cancel(); scene?.dispose(); };
  }, { scope: root });

  return (
    <section ref={root} className="hero" aria-label="Ride La Ruta de Las Tortugas">
      <div className="hero-stage">
        {failed
          ? <svg className="hero-fallback" viewBox="0 0 100 100" aria-hidden><path d={planPath(track.points)} /></svg>
          : <canvas ref={canvas} aria-hidden />}
        <div ref={marker} className="marker" aria-hidden><i /></div>
        <div className="hero-title">
          <Wide lines={["La Ruta de", "Las Tortugas"]} max={9} />
        </div>
        <div className="hero-hud" aria-hidden>
          <p className="hero-read"><b ref={kmEl}>0.0</b> km</p>
          <p className="hero-read"><b ref={upEl}>14</b> m</p>
        </div>
        <div className="hero-notes" aria-live="off">
          {notes.map((n, i) => <p key={i} data-on={i === note}>{n.text}</p>)}
        </div>
        <div className="hero-end">
          <h3>Every Friday, 5.00pm roll-out!</h3>
          <p>Social gravel with the Malaga squad. All riders and bikes are welcome!</p>
          <div className="row">
            <a className="btn" href="/rides/la-ruta-de-las-tortugas">See the ride<Ink /></a>
            <a className="btn btn-line" href="/gpx/la-ruta-de-las-tortugas.gpx" download>Download GPX<Ink /></a>
          </div>
        </div>
        <svg className="hero-profile" viewBox="0 0 1200 130" preserveAspectRatio="none" aria-hidden>
          <path className="ground" d={shape.area} />
        </svg>
        <svg ref={ink} className="hero-profile" viewBox="0 0 1200 130" preserveAspectRatio="none" style={{ clipPath: "inset(0 100% 0 0)" }} aria-hidden>
          <path className="ink" d={shape.line} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </section>
  );
}
