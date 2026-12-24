"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { collections } from "@/lib/shop-nav";
import { Ink } from "./Ink";

export function ShopNav({ current }: { current?: string }) {
  const ref = useRef<HTMLElement>(null);
  // On a phone the row scrolls sideways: start with the current category in view.
  useEffect(() => {
    const nav = ref.current!, on = nav.querySelector<HTMLElement>("[aria-current]");
    if (on) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.offsetWidth) / 2;
  }, [current]);
  return (
    <nav ref={ref} className="shop-nav" aria-label="Shop categories">
      <Link href="/shop" aria-current={!current ? "page" : undefined}>All<Ink /></Link>
      {collections.map((c) => <Link key={c.handle} href={`/collections/${c.handle}`} aria-current={current === c.handle ? "page" : undefined}>{c.title}<Ink /></Link>)}
    </nav>
  );
}
