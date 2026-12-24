import data from "@/content/products.json";
import geometry from "@/content/geometry.json";

export type Variant = { id: number; title: string; options: string[]; price: number; compareAt: number | null; available: boolean; image: string | null };
export type Product = {
  id: number; handle: string; title: string; type: string; collections: string[]; body: string;
  options: { name: string; values: string[] }[]; variants: Variant[];
  images: { src: string; width: number; height: number }[];
};

export const products = data as Product[];
export const getProduct = (handle: string) => products.find((p) => p.handle === handle);
export const geometryFor = (handle: string) => (geometry as Record<string, string>)[handle];

export const collections = [
  { handle: "complete-bikes", title: "Bikes" },
  { handle: "framesets", title: "Framesets" },
  { handle: "forks", title: "Forks" },
  { handle: "handlebars", title: "Handlebars" },
  { handle: "p-a", title: "P&A" },
  { handle: "merch", title: "Curve Merch" },
  { handle: "rental", title: "Rental & services" },
  { handle: "outlet", title: "EU outlet sale" },
];

export const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const hasRange = (p: Product) => new Set(p.variants.map((v) => v.price)).size > 1;
export const inStock = (p: Product) => p.variants.some((v) => v.available);
