"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setCartOpen, useCart } from "@/lib/cart";
import { Rise } from "./Rise";
import { Scrawl } from "./Scrawl";
import { Wordmark } from "./Wordmark";
import { Ink } from "./Ink";

const nav = [["Shop", "/shop"], ["Rides", "/rides"], ["Expeditions", "/expeditions"], ["Visit Málaga", "/visit-malaga"], ["Workshop", "/workshop"]];

const before = (i: number) => nav.slice(0, i).reduce((n, [t]) => n + t.length, 0);

export function Header() {
  const path = usePathname();
  const count = useCart().reduce((n, l) => n + l.qty, 0);
  const [menu, setMenu] = useState(false), [state, setState] = useState<"top" | "up" | "down">("top"), [fixed, setFixed] = useState(false);
  // The opening plays when the site is first loaded on the home page, not when navigating back to it.
  const [intro, setIntro] = useState(path === "/");
  const last = useRef(0), bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const f = () => {
      const y = window.scrollY;
      // Home: the bar rides up with the film (CSS sticky), then stays put for the rest of the page.
      setFixed(y > 40 && (bar.current?.getBoundingClientRect().top ?? 1) <= 0);
      const film = document.querySelector<HTMLElement>("#main > .film");
      if (film) setState(y < film.offsetHeight - (bar.current?.offsetHeight ?? 0) ? "top" : "up");
      else if (y < 40) setState("top"); else if (Math.abs(y - last.current) > 6) setState(y > last.current ? "down" : "up");
      last.current = y;
    };
    f(); window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => { window.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, [path]);
  useEffect(() => {
    if (window.scrollY > 40) return setIntro(false); // reloaded further down the page
    const t = setTimeout(() => setIntro(false), 3500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { setMenu(false); if (path !== "/") setIntro(false); }, [path]);
  useEffect(() => {
    if (!menu) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [menu]);
  return (
    <header ref={bar} className="header" data-state={menu ? "menu" : state} data-fixed={fixed} data-intro={intro}>
      <Link href="/" className="header-logo" aria-label="Curve Cycling Europe, home"><Wordmark hollow={0} /></Link>
      <button className="header-toggle" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}<Scrawl /></button>
      <nav id="nav" data-open={menu}>
        {nav.map(([t, h], i) => <Link key={h} href={h} aria-current={path.startsWith(h) ? "page" : undefined}><Rise text={t} from={before(i)} /><Scrawl on={path.startsWith(h)} /></Link>)}
      </nav>
      <p className="header-line"><Rise text="Bicycles built to explore" /></p>
      <button className="header-cart" onClick={() => setCartOpen(true)}>Cart{count > 0 && <span>{count}</span>}<Ink /></button>
    </header>
  );
}
