import type { MetadataRoute } from "next";
import { rides } from "@/content/rides";
import { routes } from "@/content/routes";
import { collections, products } from "@/lib/shop";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/shop", "/rides", "/expeditions", "/visit-malaga", "/workshop", "/contact", "/faqs",
    ...collections.map((c) => `/collections/${c.handle}`), ...products.map((p) => `/products/${p.handle}`),
    ...rides.map((r) => `/${r.kind === "expedition" ? "expeditions" : "rides"}/${r.slug}`), ...routes.map((r) => `/routes/${r.slug}`),
  ].map((p) => ({ url: `https://curvecycling.eu${p}` }));
}
