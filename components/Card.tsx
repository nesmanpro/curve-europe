"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { cdnImage } from "@/lib/format";
import { calm, gsap, useGSAP } from "@/lib/motion";
import type { Photo } from "@/lib/backdrop";
import { Arrow } from "./Arrow";

const STROKE = "M-8 22C22 -8 66 -12 108 6C66 18 22 38 -4 58C34 46 74 42 110 46C72 62 32 82 4 102C44 88 80 84 112 88";

/** With a single photo, the marker uncovers a close-up of it, centred `at` this far down. In the units of the 100 x 100 swap. */
const closeUp = (p: Photo, at: number) => {
  const k = 150 / Math.min(p.width, p.height), width = p.width * k, height = p.height * k;
  return { x: 50 - width / 2, y: 50 - height * at, width, height };
};

/** Photo, name, one line and an arrow. On hover the marker crosses the photo and leaves the second one behind it. */
export function Card({ href, title, line, note, photo, second, back, fill, closeAt = 0.5, priority }: { href: string; title: string; line: string; note?: string; photo?: Photo; second?: Photo; back?: string; fill?: boolean; closeAt?: number; priority?: boolean }) {
  const root = useRef<HTMLAnchorElement>(null), tl = useRef<gsap.core.Timeline>(null), [armed, setArmed] = useState(false);
  const id = `m${href.replace(/\W/g, "")}`;
  const swap = second ?? photo, swapSrc = swap && cdnImage(swap.src, second ? 900 : 1400);
  const { contextSafe } = useGSAP({ scope: root });
  const over = useRef(false);
  const enter = contextSafe(async () => {
    over.current = true;
    if (!swapSrc) return;
    setArmed(true); // the second photo is only fetched once someone asks for it
    const img = new window.Image(); img.src = swapSrc;
    await img.decode().catch(() => {});
    if (!over.current || !root.current) return;
    if (!tl.current) {
      const [mask, ink] = root.current.querySelectorAll(".card-swap path");
      const draw = { strokeDashoffset: 0, strokeWidth: 52, duration: 0.7, ease: "power1.inOut" }, hide = { strokeDashoffset: 1, strokeWidth: 0 };
      tl.current = gsap.timeline({ paused: true }).fromTo(ink, hide, draw, 0).fromTo(mask, hide, draw, 0.2);
    }
    if (calm()) tl.current.progress(1); else tl.current.timeScale(1).play();
  });
  const leave = () => { over.current = false; if (calm()) tl.current?.progress(0).pause(); else tl.current?.timeScale(1.5).reverse(); };
  // The photo is shown whole and `back` carries its backdrop on to fill the square, or it fills the square itself (`fill`).
  const flat = photo ? photo.width / photo.height : 1, fade = flat > 1.05 ? "y" : flat < 0.95 ? "x" : undefined;
  return (
    <Link ref={root} href={href} className="card" onPointerEnter={(e) => { if (e.pointerType !== "touch") enter(); }} onPointerLeave={leave} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) enter(); }} onBlur={leave}>
      <div className="card-img" data-fade={fill ? undefined : fade} data-fill={fill || undefined} style={{ background: back }}>
        {photo && <Image src={photo.src} alt="" fill priority={priority} sizes="(max-width: 800px) 100vw, 33vw" style={fill && !second ? { objectPosition: `50% ${(25 + closeAt * 50).toFixed(0)}%` } : undefined} />}
        {swap && <svg className="card-swap" viewBox="0 0 100 100" aria-hidden>
          <mask id={id} maskUnits="userSpaceOnUse" x="-1" y="-1" width="102" height="102"><path d={STROKE} pathLength={1} stroke="#fff" /></mask>
          <path d={STROKE} pathLength={1} />
          {armed && <image href={swapSrc} {...(second ? { x: -1, y: -1, width: 102, height: 102 } : closeUp(swap, closeAt))} preserveAspectRatio="xMidYMid slice" mask={`url(#${id})`} />}
        </svg>}
      </div>
      <div className="card-foot">
        {second && <img className="card-thumb" src={cdnImage(second.src, 160)} alt="" loading="lazy" />}
        <div><h3>{title}</h3><p>{line}{note && <span>{note}</span>}</p></div>
        <span className="round"><Arrow /></span>
      </div>
    </Link>
  );
}
