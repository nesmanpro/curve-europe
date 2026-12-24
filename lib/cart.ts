"use client";
import { useSyncExternalStore } from "react";

export type CartLine = { variantId: number; handle: string; title: string; variant: string; price: number; image?: string; qty: number };
const KEY = "curve-cart", EMPTY: CartLine[] = [];
let lines: CartLine[] = EMPTY, loaded = false, open = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(v)) lines = v; } catch { /* unreadable cart: start empty */ }
}
function commit(next: CartLine[]) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: cart lives in memory */ }
  emit();
}
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export const useCart = () => useSyncExternalStore(subscribe, () => { load(); return lines; }, () => EMPTY);
export const useCartOpen = () => useSyncExternalStore(subscribe, () => open, () => false);
export const setCartOpen = (v: boolean) => { open = v; emit(); };

export function addToCart(line: Omit<CartLine, "qty">) {
  load();
  const hit = lines.find((l) => l.variantId === line.variantId);
  open = true;
  commit(hit ? lines.map((l) => (l === hit ? { ...l, qty: l.qty + 1 } : l)) : [...lines, { ...line, qty: 1 }]);
}
export const setQty = (variantId: number, qty: number) =>
  commit(qty < 1 ? lines.filter((l) => l.variantId !== variantId) : lines.map((l) => (l.variantId === variantId ? { ...l, qty } : l)));

/** Shopify cart permalink: hands the exact variants to Curve's own checkout. */
export const checkoutUrl = (l: CartLine[]) => `https://curvecycling.eu/cart/${l.map((x) => `${x.variantId}:${x.qty}`).join(",")}`;
