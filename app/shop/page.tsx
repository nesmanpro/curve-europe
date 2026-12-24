import type { Metadata } from "next";
import Link from "next/link";
import { HolidayNotice } from "@/components/HolidayNotice";
import { PhotoHead } from "@/components/PhotoHead";
import { ProductCard } from "@/components/ProductCard";
import { ShopNav } from "@/components/ShopNav";
import { Wide } from "@/components/Wide";
import { collections, products } from "@/lib/shop";
import { Title } from "@/components/Title";

export const metadata: Metadata = { title: "Shop", description: "Titanium and steel bikes, framesets, forks and extra wide handlebars from Curve.", alternates: { canonical: "/shop" } };

export default function Shop() {
  return (
    <>
      <PhotoHead photo="Untitled-4.jpg" at="50% 60%"><Wide as="h1" lines={["The future", "is wide"]} max={13} room={88} /><HolidayNotice /></PhotoHead>
      <ShopNav />
      {collections.map((c, i) => {
        const list = products.filter((p) => p.collections.includes(c.handle)).slice(0, 3);
        return (
          <section key={c.handle} className="shelf">
            <div className="shelf-head"><Title text={c.title} /><Link href={`/collections/${c.handle}`}>See all {c.title.toLowerCase().replace("eu ", "EU ").replace("p&a", "P&A").replace("curve", "Curve")}</Link></div>
            <ul className="grid">{list.map((p, n) => <ProductCard key={p.handle} p={p} priority={i === 0 && n < 2} />)}</ul>
          </section>
        );
      })}
    </>
  );
}
