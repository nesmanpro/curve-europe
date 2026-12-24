"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, calm } from "@/lib/motion";
import { Arrow } from "./Arrow";
import { Ink } from "./Ink";
import { Title } from "./Title";
import { Wordmark } from "./Wordmark";

const policies = "https://curvecycling.eu/policies/";
const menu = [["Shop", "/shop"], ["Rides", "/rides"], ["Expeditions", "/expeditions"], ["Visit Málaga", "/visit-malaga"], ["Workshop", "/workshop"], ["FAQs", "/faqs"]];
const social = [["Instagram", "https://www.instagram.com/curvecycling.europe/"], ["YouTube", "https://www.youtube.com/@CurveCyclingAust"], ["Strava", "https://www.strava.com/clubs/1983675"], ["WhatsApp", "https://chat.whatsapp.com/It9XCxcy4ZlGdSxlqE7NAM?mode=gi_t"]];
const legal = [["Privacy", "privacy-policy"], ["Refunds", "refund-policy"], ["Terms", "terms-of-service"], ["Shipping", "shipping-policy"], ["Cancellation", "subscription-policy"]];

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (calm()) return;
    // The logo is squashed against the floor, stretches as the footer comes up and springs into shape at the end.
    const mark = ".footer-mark";
    let settled = false;
    const settle = () => { if (!settled) { settled = true; gsap.to(mark, { scaleY: 1, duration: 1.4, ease: "elastic.out(1.2, 0.35)", overwrite: true }); } };
    gsap.set(mark, { scaleY: 0.15, transformOrigin: "50% 100%" });
    ScrollTrigger.create({
      trigger: ref.current, start: "top bottom", end: "bottom bottom",
      onUpdate: (s) => {
        if (s.progress >= 0.9) return settle();
        settled = false;
        gsap.to(mark, { scaleY: Math.min(1.3, 0.15 + s.progress * 1.1), duration: 0.1, ease: "power1.out", overwrite: true });
      },
      onLeave: settle,
    });
  }, { scope: ref });
  return (
    <footer ref={ref} className="footer">
      <div className="footer-top">
        <div className="footer-say">
          <Title text={["See you", "out on", "the road"]} />
          <Link className="btn" href="/contact">Get in touch<Ink /></Link>
          <p><span>Email us</span><a href="mailto:malaga@curvecycling.com">malaga@curvecycling.com</a></p>
        </div>
        <nav aria-label="Footer"><ul>{menu.map(([t, h]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul></nav>
        <ul>{social.map(([t, h]) => <li key={h}><a href={h}>{t}<Arrow /></a></li>)}</ul>
        <p className="footer-where"><a href="https://maps.app.goo.gl/ny2j7VTnvuBVhYfJ6">Calle Nerja 10,<br />29004, Málaga</a></p>
      </div>
      <div className="footer-legal">
        <span>© {new Date().getFullYear()} Curve Cycling Europe</span>
        {legal.map(([t, h]) => <a key={h} href={policies + h}>{t}</a>)}
        <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Map data</a>
      </div>
      <Wordmark className="footer-mark" weight={18} hollow={0} />
    </footer>
  );
}
