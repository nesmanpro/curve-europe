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

/** `photo` heads the collection page; `at` is the part kept in view when it is cropped. */
export const collections = [
  { handle: "complete-bikes", title: "Bikes", photo: "CARBOKEVSPOKEN2025-2_9867c543-a8b2-4a76-877f-aa55ca1a7a52.jpg", at: "50% 55%" },
  { handle: "framesets", title: "Framesets", photo: "BK32_Welding_4-9_e57839b2-85b4-42bb-b8f3-8e09c8eede7e.jpg", at: "50% 40%" },
  { handle: "forks", title: "Forks", photo: "CARBOKEV_SPOKEN_2025-9_c4fa83e4-e4ee-4cd2-8778-df31bda94472.jpg", at: "50% 45%" },
  { handle: "handlebars", title: "Handlebars", photo: "IMG_4907_7c8e6cfb-23d0-40b5-98d9-f874bbef9fb6.jpg", at: "50% 45%" },
  { handle: "p-a", title: "P&A", photo: "Copy_of_007-0807.jpg", at: "50% 50%" },
  { handle: "merch", title: "Curve Merch", photo: "IMG_6422.jpg", at: "50% 45%" },
  { handle: "rental", title: "Rental & services", photo: "Curve_EU_Dealers_Summit-54.jpg", at: "50% 70%" },
  { handle: "outlet", title: "EU outlet sale", photo: "IMG_4916_ef3707dc-17ba-46b2-8630-c1e0a8699538.jpg", at: "50% 55%" },
];

export const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const hasRange = (p: Product) => new Set(p.variants.map((v) => v.price)).size > 1;
export const inStock = (p: Product) => p.variants.some((v) => v.available);
