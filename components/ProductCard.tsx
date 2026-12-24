import { backdrop } from "@/lib/backdrop";
import { money } from "@/lib/format";
import { fromPrice, hasRange, inStock, type Product } from "@/lib/shop";
import { Card } from "./Card";

export function ProductCard({ p, priority }: { p: Product; priority?: boolean }) {
  return <li><Card href={`/products/${p.handle}`} title={p.title} line={`${hasRange(p) ? "From " : ""}${money(fromPrice(p))}`} note={inStock(p) ? undefined : "Sold out"} photo={p.images[0]} second={p.images[1]} back={backdrop(p)?.css} priority={priority} /></li>;
}
