"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Ride } from "@/content/rides";
import { calm, gsap, useGSAP } from "@/lib/motion";

export type ListedRide = Pick<Ride, "slug" | "title" | "when" | "meta" | "summary" | "image" | "kind"> & { shape?: string };

const BELOW = "inset(100% 0% 0% 0% round 1rem)", OPEN = "inset(0% 0% 0% 0% round 1rem)", ABOVE = "inset(0% 0% 100% 0% round 1rem)";

/** Full-width list. The photo of the line under the pointer rises into view and follows it sideways; on the next line it rolls on to the next photo. */
export function RideList({ rides }: { rides: ListedRide[] }) {
  const root = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), [armed, setArmed] = useState(false);
  const photos = rides.filter((r) => r.image);
  const to = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc }>(null), open = useRef(false);
  const { contextSafe } = useGSAP(() => {
    gsap.set(pic.current, { clipPath: BELOW, autoAlpha: 0 });
    const move = { duration: calm() ? 0 : 0.6, ease: "power3.out" };
    to.current = { x: gsap.quickTo(pic.current, "x", move), y: gsap.quickTo(pic.current, "y", move) };
  }, { scope: root });

  const follow = (clientX: number, jump: boolean) => {
    const box = root.current!.getBoundingClientRect(), w = pic.current!.offsetWidth;
    // Beside the pointer, so it doesn't sit on the name being read, and never past the edge.
    const x = Math.max(0, Math.min(clientX - box.left + 40, box.width - w));
    if (jump) to.current!.x(x, x); else to.current!.x(x);
  };
  const show = contextSafe((slug: string, row: HTMLElement, clientX: number) => {
    setArmed(true);
    const at = photos.findIndex((r) => r.slug === slug);
    if (at < 0) return hide();
    const y = row.offsetTop + row.offsetHeight / 2 - pic.current!.offsetHeight / 2, first = !open.current;
    follow(clientX, first);
    if (first) to.current!.y(y, y); else to.current!.y(y);
    const roll = pic.current!.firstElementChild, still = calm();
    if (first) gsap.set(roll, { yPercent: -100 * at }); else gsap.to(roll, { yPercent: -100 * at, duration: still ? 0 : 0.6, ease: "power3.inOut", overwrite: true });
    open.current = true;
    if (first) {
      gsap.killTweensOf(pic.current, "clipPath,opacity,visibility");
      gsap.fromTo(pic.current, { clipPath: BELOW, autoAlpha: 1 }, { clipPath: OPEN, duration: still ? 0 : 0.6, ease: "power3.inOut" });
    }
  });
  const hide = contextSafe(() => { open.current = false; gsap.killTweensOf(pic.current, "clipPath,opacity,visibility"); gsap.to(pic.current, { clipPath: ABOVE, duration: calm() ? 0 : 0.4, ease: "power3.inOut", onComplete: () => { gsap.set(pic.current, { autoAlpha: 0 }); } }); });
  const middle = () => root.current!.getBoundingClientRect().left + root.current!.offsetWidth * 0.5;

  return (
    <div ref={root} className="rides" onPointerLeave={hide} onPointerMove={(e) => { if (e.pointerType === "mouse" && open.current) follow(e.clientX, false); }}>
      <ul className="rides-list">
        {rides.map((r) => (
          <li key={r.slug}>
            <Link href={r.kind === "expedition" ? `/expeditions/${r.slug}` : `/rides/${r.slug}`}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") show(r.slug, e.currentTarget, e.clientX); }}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) show(r.slug, e.currentTarget, middle()); }} onBlur={hide}>
              <span className="rides-when">{r.when}</span>
              <span className="rides-title">{r.title}</span>
              <span className="rides-meta">{r.meta}</span>
              {r.shape && <svg viewBox="0 0 100 100" className="rides-shape" aria-label="Route available"><path d={r.shape} pathLength={1} /></svg>}
            </Link>
          </li>
        ))}
      </ul>
      <div ref={pic} className="rides-pic" aria-hidden>
        <div>{photos.map((r, i) => <div key={r.slug}>{(armed || i === 0) && <Image src={r.image!} alt="" fill sizes="28vw" loading={armed ? "eager" : "lazy"} />}</div>)}</div>
      </div>
    </div>
  );
}
