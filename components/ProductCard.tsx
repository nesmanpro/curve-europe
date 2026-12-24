import cards from "@/content/cards.json";
import { backdrop } from "@/lib/backdrop";
import { money } from "@/lib/format";
import { fromPrice, hasRange, inStock, type Product } from "@/lib/shop";
import { Card } from "./Card";

const square = (src?: string) => src ? { src, width: 1024, height: 1024 } : undefined;

/** How far down its only photo the close-up on hover looks, when it is not the middle. */
const CLOSE: Record<string, number> = { "sale-forks": 0.66, "shuttle-casa-curve-to-from-airport-center": 0.74 };

export function ProductCard({ p, priority }: { p: Product; priority?: boolean }) {
  // Edited photos made for the cards, where there are any; otherwise the shop's own.
  const own = (cards as Record<string, { first?: string; second?: string }>)[p.handle], first = square(own?.first);
  return <li><Card href={`/products/${p.handle}`} title={p.title} line={`${hasRange(p) ? "From " : ""}${money(fromPrice(p))}`} note={inStock(p) ? undefined : "Sold out"} photo={first ?? p.images[0]} second={square(own?.second) ?? p.images[1]} back={first ? undefined : backdrop(p)?.css} fill={!first && backdrop(p)?.scene} closeAt={CLOSE[p.handle] ?? (p.collections.includes("forks") ? 0.66 : 0.5)} priority={priority} /></li>;
}
