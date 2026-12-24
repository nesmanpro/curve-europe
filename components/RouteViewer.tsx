"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "@/lib/gpx";
import type { TerrainScene } from "@/lib/terrain-scene";
import { gsap, calm } from "@/lib/motion";
import { km, metres } from "@/lib/format";
import { planPath, profile } from "@/lib/track-shape";
import { Ink } from "./Ink";

export function RouteViewer({ track, file, title }: { track: Track; file: string; title: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), marker = useRef<HTMLDivElement>(null), ink = useRef<SVGSVGElement>(null);
  const kmEl = useRef<HTMLElement>(null), upEl = useRef<HTMLElement>(null), range = useRef<HTMLInputElement>(null), thumb = useRef<HTMLElement>(null);
  const scene = useRef<TerrainScene | null>(null), tween = useRef<gsap.core.Tween | null>(null);
  const [riding, setRiding] = useState(false), [close, setClose] = useState(false), [failed, setFailed] = useState(false);
  const shape = profile(track.points, 1200, 150, 10);
  const state = useRef({ p: 0, idle: true });

  const show = useCallback((p: number) => {
    const pt = track.points[Math.round(p * (track.points.length - 1))];
    if (kmEl.current) kmEl.current.textContent = pt[3].toFixed(1);
    if (upEl.current) upEl.current.textContent = String(Math.round(pt[2]));
    if (ink.current) ink.current.style.clipPath = `inset(-20px ${(1 - p) * 100}% 0 0)`;
    if (thumb.current) { thumb.current.style.left = `${p * 100}%`; thumb.current.style.bottom = `${(10 + (Math.max(0, pt[2]) / shape.top) * 130) / 1.5}%`; }
    if (range.current) { range.current.value = String(p); range.current.setAttribute("aria-valuetext", `${pt[3].toFixed(1)} km, ${Math.round(pt[2])} m`); }
  }, [track, shape.top]);

  const move = useCallback((p: number) => {
    state.current = { p, idle: false };
    show(p);
    scene.current?.set({ progress: p, draw: p });
  }, [show]);

  const stop = useCallback(() => { tween.current?.kill(); tween.current = null; setRiding(false); }, []);

  useEffect(() => {
    let gone = false;
    import("@/lib/terrain-scene").then(async ({ TerrainScene }) => {
      if (gone || !canvas.current) return;
      const s = (scene.current = new TerrainScene(canvas.current, { damping: !calm() }));
      s.offset.y = -0.04;
      s.onFrame = (m) => { if (marker.current) { marker.current.style.transform = `translate(${m.x}px,${m.y}px)`; marker.current.style.opacity = m.visible ? "1" : "0"; } };
      await s.init(track.points);
      if (gone) return;
      s.set({ chase: 0, progress: 0, draw: 0, orbit: -0.5 }, true);
      s.set({ draw: 1, orbit: 0 });
      gsap.to(canvas.current, { opacity: 1, duration: 0.5 });
    }).catch(() => setFailed(true));
    return () => { gone = true; tween.current?.kill(); scene.current?.dispose(); scene.current = null; };
  }, [track]);

  const ride = () => {
    if (riding) return stop();
    const from = state.current.p > 0.995 ? 0 : state.current.p, o = { p: from };
    scene.current?.set({ chase: 1 }); setClose(true); setRiding(true);
    tween.current = gsap.to(o, { p: 1, duration: Math.min(75, 18 + track.km * 0.4) * (1 - from), ease: "none", onUpdate: () => move(o.p), onComplete: () => { stop(); setClose(false); scene.current?.set({ chase: 0 }); } });
  };
  const zoom = () => { const c = !close; setClose(c); if (!c) stop(); scene.current?.set({ chase: c ? 1 : 0 }); };

  return (
    <section className="viewer" aria-label={`Map of ${title}`}>
      <div className="viewer-map">
        {failed ? <svg className="hero-fallback" viewBox="0 0 100 100" aria-hidden><path d={planPath(track.points)} /></svg> : <canvas ref={canvas} aria-hidden />}
        {!failed && <div ref={marker} className="marker" aria-hidden><i /></div>}
        <div className="viewer-tools">
          {!failed && <button className="btn" onClick={ride}>{riding ? "Pause" : "Ride the route"}<Ink /></button>}
          {!failed && <button className="btn btn-line" onClick={zoom}>{close ? "Whole route" : "Follow the marker"}<Ink /></button>}
        </div>
        <p className="viewer-read" aria-hidden><span><b ref={kmEl}>0.0</b> km</span><span><b ref={upEl}>{Math.round(track.points[0][2])}</b> m</span></p>
      </div>
      <div className="viewer-profile">
        <svg viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden><path className="ground" d={shape.area} /></svg>
        <svg ref={ink} viewBox="0 0 1200 150" preserveAspectRatio="none" style={{ clipPath: "inset(0 100% 0 0)" }} aria-hidden><path className="passed" d={shape.area} /><path className="ink" d={shape.line} vectorEffect="non-scaling-stroke" /></svg>
        <i ref={thumb} className="viewer-thumb" style={{ left: 0, bottom: `${(10 + (track.points[0][2] / shape.top) * 130) / 1.5}%` }} />
        <input ref={range} type="range" min={0} max={1} step={0.001} defaultValue={0} aria-label="Position along the route" onChange={(e) => { stop(); move(Number(e.target.value)); }} />
      </div>
      <dl className="viewer-facts">
        <div><dt>Distance</dt><dd>{km(track.km)}</dd></div>
        <div><dt>Climbing</dt><dd>{metres(track.gain)}</dd></div>
        <div><dt>Highest point</dt><dd>{Math.round(track.high)} m</dd></div>
        <a className="btn" href={`/gpx/${file}`} download>Download GPX<Ink /></a>
      </dl>
    </section>
  );
}
