"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, calm, afterIntro } from "@/lib/motion";
import { Ink } from "./Ink";
import { Title } from "@/components/Title";

const cdn = (f: string) => `https://curvecycling.eu/cdn/shop/files/${f}`;
const stops = [
  {
    img: "Curve_EU_Dealers_Summit-108.jpg", alt: "Two Curve riders at a coffee stop above a white village", w: 3, h: 2,
    text: ["Malaga, Spain is the home of our European HQ. Here you'll find a showroom, loaded with dream machines all available to test ride. The Malaga team are hosting weekly rides all through the year to keep you entertained during your visit."],
  },
  { img: "DSC01722.webp", alt: "The KEVAN shuttle van outside Casa Curve", w: 2, h: 3, title: "The Bikepackers Destination", text: ["Our Malaga HQ is the perfect destination for bikepackers before or after a big adventure! Airport Transfers? Bike boxing? No worries!"], href: "/visit-malaga", cta: "Plan your visit" },
  { img: "Untitled-4.jpg", alt: "The Casa Curve showroom full of bikes", w: 3, h: 2, title: "Showroom and Rental bikes", text: ["We have a full fleet of bikes available to hire. So if its road, gravel or a weekend bikepacking mission. We've got you covered!"], href: "/products/rent-a-curve-in-malaga", cta: "Book your rental" },
  { img: "Untitled_794c1628-4127-474b-806a-abd9317528ee.jpg", alt: "A mechanic truing a wheel in the Curve workshop", w: 3, h: 2, title: "Workshop", text: ["We have a fully fledged workshop ready to help you with all your bike needs! Whether it's a quick check over or a full service, book your bike in!"], href: "/workshop", cta: "Book your service" },
];

type Pt = { x: number; y: number };
/** Smooth curve through points (Catmull-Rom as béziers). */
const through = (p: Pt[], k = 0.2) =>
  p.slice(1).reduce((d, b, i) => {
    const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b;
    return d + `C${a.x + (b.x - z.x) * k} ${a.y + (b.y - z.y) * k} ${b.x - (c.x - a.x) * k} ${b.y - (c.y - a.y) * k} ${b.x} ${b.y}`;
  }, `M${p[0].x} ${p[0].y}`);

export function TheLine() {
  const root = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null), path = useRef<SVGPathElement>(null), dot = useRef<SVGGElement>(null);

  useGSAP(() => {
    const el = root.current!, line = path.current!, still = calm();
    let table: [number, number][] = [], total = 0;
    const pos = { l: 0 };

    const build = () => {
      const box = el.getBoundingClientRect(), W = box.width, H = el.offsetHeight;
      svg.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const pts: Pt[] = [{ x: W + 60, y: Math.min(90, H * 0.02) }, { x: W * 0.62, y: H * 0.035 }];
      const pics = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((n) => { const r = n.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, h: r.height, w: r.width }; });
      pics.forEach((c, i) => {
        const side = c.x > W / 2 ? 1 : -1;
        pts.push({ x: c.x, y: c.y });
        const next = pics[i + 1];
        if (!next) { pts.push({ x: W * 0.5, y: H + 60 }); return; }
        // A switchback in the gap before the next stop.
        const gap = next.y - c.y, r = Math.min(W * 0.085, 120);
        const cx = W / 2 + side * W * 0.06, cy = c.y + gap * 0.52;
        pts.push({ x: cx + side * r * 1.2, y: cy - r * 0.4 }, { x: cx, y: cy + r }, { x: cx - side * r, y: cy }, { x: cx, y: cy - r * 0.9 }, { x: cx + side * r * 0.2, y: cy + r * 1.5 });
      });
      line.setAttribute("d", through(pts));
      total = line.getTotalLength();
      line.style.strokeDasharray = `${total}`;
      table = []; let top = -Infinity;
      for (let i = 0; i <= 240; i++) { const l = (i / 240) * total; top = Math.max(top, line.getPointAtLength(l).y); table.push([top, l]); }
      paint();
    };
    const paint = () => {
      if (still) { line.style.strokeDashoffset = "0"; return; }
      line.style.strokeDashoffset = `${total - pos.l}`;
      const a = line.getPointAtLength(pos.l);
      dot.current?.setAttribute("transform", `translate(${a.x} ${a.y})`);
    };
    const ro = new ResizeObserver(build); // fires once on observe
    const cancel = afterIntro(() => ro.observe(el));
    if (!still) {
      const to = gsap.quickTo(pos, "l", { duration: 0.7, ease: "power2.out", onUpdate: paint });
      ScrollTrigger.create({
        trigger: el, start: "top bottom", end: "bottom top",
        onUpdate: () => {
          if (!table.length) return;
          const y = innerHeight * 0.62 - el.getBoundingClientRect().top;
          let a = 0, b = table.length - 1;
          while (a < b) { const m = (a + b) >> 1; if (table[m][0] < y) a = m + 1; else b = m; }
          const [y1, l1] = table[a], [y0, l0] = table[Math.max(0, a - 1)];
          to(y1 > y0 && y < y1 ? l0 + (l1 - l0) * Math.max(0, (y - y0) / (y1 - y0)) : l1);
        },
      });
    }
    return () => { cancel(); ro.disconnect(); };
  }, { scope: root });

  return (
    <section ref={root} className="line">
      <svg ref={svg} className="line-svg" aria-hidden>
        <path ref={path} />
        <g ref={dot}><circle r="17" /></g>
      </svg>
      <div className="line-intro">
        <p>Whether you&rsquo;re hunting for a refined titanium bike to last the test of time, an ultra-wide drop bar to improve your gravel cycling experience, a finely tuned steel adventure bike, or a bikepacking bike to explore the more remote corners of the globe, we&rsquo;re ready to help.</p>
      </div>
      {stops.map((s, i) => (
        <div key={i} className={`stop ${s.h > s.w ? "stop-tall" : ""}`}>
          <div className="stop-img" data-stop>
            <Image src={cdn(s.img)} alt={s.alt} width={s.w * 400} height={s.h * 400} sizes="(max-width: 800px) 88vw, 46vw" />
          </div>
          <div className="stop-text">
            {s.title && <Title as="h3" text={s.title} />}
            {s.text.map((t) => <p key={t}>{t}</p>)}
            {s.href && <Link className="btn" href={s.href}>{s.cta}<Ink /></Link>}
          </div>
        </div>
      ))}
    </section>
  );
}
