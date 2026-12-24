import Link from "next/link";
import { collections } from "@/lib/shop";
import { Ink } from "./Ink";
export const ShopNav = ({ current }: { current?: string }) => (
  <nav className="shop-nav" aria-label="Shop categories">
    <Link href="/shop" aria-current={!current ? "page" : undefined}>All<Ink /></Link>
    {collections.map((c) => <Link key={c.handle} href={`/collections/${c.handle}`} aria-current={current === c.handle ? "page" : undefined}>{c.title}<Ink /></Link>)}
  </nav>
);
