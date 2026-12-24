import data from "@/content/products.json";
import geometry from "@/content/geometry.json";
import standIns from "@/content/stand-ins.json";

export type Variant = { id: number; title: string; options: string[]; price: number; compareAt: number | null; available: boolean; image: string | null };
export type Product = {
  id: number; handle: string; title: string; type: string; collections: string[]; body: string;
  options: { name: string; values: string[] }[]; variants: Variant[];
  images: { src: string; width: number; height: number }[];
};

/** For products the shop has no photo of. One uploaded there later wins. */
export const products = (data as Product[]).map((p) => {
  const own = (standIns as Record<string, { photo: Product["images"][number] }>)[p.handle];
  return own && !p.images.length ? { ...p, images: [own.photo] } : p;
});
export const getProduct = (handle: string) => products.find((p) => p.handle === handle);
export const geometryFor = (handle: string) => (geometry as Record<string, string>)[handle];

export { collections } from "./shop-nav";

export const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const hasRange = (p: Product) => new Set(p.variants.map((v) => v.price)).size > 1;
export const inStock = (p: Product) => p.variants.some((v) => v.available);
