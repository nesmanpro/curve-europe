"use client";
import { useEffect, useRef } from "react";
import { calm, gsap } from "@/lib/motion";

type Dot = { x: number; y: number; w: number };
const between = (a: number, b: number) => a + Math.random() * (b - a);

type Knot = [number, number];
/** The three gestures. `len` is the width of the word in em; every call comes out a little different. */
const gestures: ((len: number) => Knot[])[] = [
  // Zigzag: uneven peaks, slanted strokes that double back.
  (len) => {
    const k: Knot[] = [[between(-0.08, 0.04), between(0.04, 0.12)]];
    let x = k[0][0];
    while (x < len - 0.75) {
      const tall = between(0.55, 1.1) * (1 - 0.35 * (x / len));
      x += between(0.42, 0.85); k.push([x, -0.17 * tall]);
      x -= between(-0.06, 0.24); k.push([x, 0.19 * tall * between(0.7, 1.15)]);
    }
    k.push([(len + x) / 2 + 0.12, -between(0, 0.08)], [len + between(-0.05, 0.14), between(-0.08, 0.05)]);
    return k;
  },
  // Loops, as in joined-up writing.
  (len) => {
    const k: Knot[] = [[between(-0.1, 0), between(0.08, 0.14)]];
    let x = between(0.2, 0.4);
    while (x < len - 0.5) {
      const r = between(0.13, 0.24), tall = between(0.13, 0.22);
      k.push([x + r, between(-0.02, 0.05)], [x + r * 0.3, -tall], [x - r * 0.7, between(-0.03, 0.03)], [x + r * 0.5, tall * between(0.75, 1)]);
      x += between(0.55, 0.95);
    }
    k.push([len + between(-0.05, 0.15), between(-0.1, 0.02)]);
    return k;
  },
  // Tight scribble that lets go into one long stroke.
  (len) => {
    const k: Knot[] = [[between(-0.08, 0), between(-0.05, 0.08)]], tight = len * between(0.35, 0.55);
    let x = 0;
    while (x < tight) {
      x += between(0.24, 0.42); k.push([x, -between(0.1, 0.22)]);
      x -= between(0.02, 0.16); k.push([x, between(0.12, 0.23)]);
    }
    const rest = len - x;
    k.push([x + rest * 0.35, -between(0.02, 0.12)], [x + rest * 0.7, between(0.03, 0.12)], [len + between(0, 0.18), -between(0.02, 0.14)]);
    return k;
  },
];

/** A gesture as short pieces of marker, with pressure that comes and goes. */
function squiggle(len: number, kind: number): Dot[] {
  const drift = between(-0.1, 0.02); // a hand rarely keeps level
  const knots = gestures[kind](len).map(([x, y]): Knot => [x, y + drift * (x / len)]);
  // Smooth curve through the knots, sampled into short pieces of varying width.
  const at = (i: number) => knots[Math.max(0, Math.min(knots.length - 1, i))], dots: Dot[] = [];
  const a = between(0, 6), b = between(0, 6);
  for (let i = 0; i < knots.length - 1; i++) for (let k = 0; k < 16; k++) {
    const t = k / 16, [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3);
    dots.push({ x: c(0), y: c(1), w: 0 });
  }
  dots.forEach((d, i) => {
    const u = i / (dots.length - 1), down = i ? Math.max(-1, Math.min(1, (d.y - dots[i - 1].y) * 30)) : 0;
    d.w = 0.135 + 0.028 * down + 0.02 * Math.sin(u * 9 + a) + 0.012 * Math.sin(u * 23 + b);
    d.w *= Math.min(1, 0.6 + u * 6) * (u > 0.8 ? 1 - (u - 0.8) * 3 : 1); // lands soft, lifts off thin
  });
  return dots;
}

/** Put inside a link: on hover one of three hand-drawn squiggles underlines it from left to right; afterwards it leaves from left to right too. `on` keeps it drawn. */
export function Scrawl({ on = false }: { on?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), keep = useRef(on), sync = useRef(() => {});
  useEffect(() => {
    const canvas = ref.current!, host = canvas.parentElement as HTMLElement, ctx = canvas.getContext("2d")!;
    const pen = { tail: 0, head: 0 };
    let dots: Dot[] = [], kind = Math.floor(Math.random() * 3), em = 16, len = 0, drawn = false, hover = false, anim: gsap.core.Timeline | undefined;
    const paint = () => {
      const r = devicePixelRatio || 1, w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
      if (pen.head <= pen.tail || !dots.length) return;
      ctx.setTransform(em * r, 0, 0, em * r, 0.3 * em * r, h / 2); // the canvas is .3em wider than the word on each side
      ctx.strokeStyle = getComputedStyle(canvas).color; ctx.lineCap = "round";
      const n = dots.length - 1, from = pen.tail * n, to = pen.head * n;
      const point = (f: number) => { const i = Math.min(n - 1, Math.floor(f)), t = f - i, p = dots[i], q = dots[i + 1]; return [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t]; };
      for (let i = Math.floor(from); i < to; i++) {
        ctx.lineWidth = dots[i].w; ctx.beginPath();
        ctx.moveTo(...(point(Math.max(from, i)) as [number, number])); ctx.lineTo(...(point(Math.min(to, i + 1)) as [number, number])); ctx.stroke();
      }
    };
    const measure = () => {
      em = parseFloat(getComputedStyle(host).fontSize);
      const l = canvas.clientWidth / em - 0.6;
      if (l > 0 && Math.abs(l - len) > 0.05) { len = l; dots = squiggle(len, kind); }
      paint();
    };
    sync.current = () => {
      const want = hover || keep.current || host.matches(":focus-visible");
      if (want === drawn) return;
      drawn = want; anim?.kill();
      if (calm()) { pen.tail = 0; pen.head = want ? 1 : 0; paint(); return; }
      anim = gsap.timeline({ onUpdate: paint });
      if (!want) { anim.to(pen, { head: 1, duration: 0.2, ease: "none" }, 0).to(pen, { tail: 1, duration: 0.45, ease: "power1.inOut" }, 0); return; }
      if (pen.tail > 0 && pen.tail < 1) anim.to(pen, { tail: 1, duration: 0.1, ease: "none" });
      anim.call(() => { pen.tail = pen.head = 0; kind = (kind + 1 + Math.floor(Math.random() * 2)) % 3; if (len) dots = squiggle(len, kind); }) // never the same gesture twice running
        .fromTo(pen, { head: 0 }, { head: 1, duration: 0.55, ease: "power1.inOut", immediateRender: false });
    };
    const enter = (e: PointerEvent) => { if (e.pointerType !== "touch") { hover = true; sync.current(); } };
    const leave = () => { hover = false; sync.current(); };
    const focus = () => sync.current();
    const size = new ResizeObserver(measure);
    size.observe(canvas); measure(); sync.current();
    host.addEventListener("pointerenter", enter); host.addEventListener("pointerleave", leave);
    host.addEventListener("focus", focus); host.addEventListener("blur", focus);
    return () => {
      size.disconnect(); anim?.kill();
      host.removeEventListener("pointerenter", enter); host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focus", focus); host.removeEventListener("blur", focus);
    };
  }, []);
  useEffect(() => { keep.current = on; sync.current(); }, [on]);
  return <canvas ref={ref} className="scrawl" aria-hidden />;
}
