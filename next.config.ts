import type { NextConfig } from "next";
const to = (source: string, destination: string) => ({ source, destination, permanent: true });
const config: NextConfig = {
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts" },
  outputFileTracingIncludes: { "/**": ["./public/gpx/*.gpx"] },
  // Addresses from the current Shopify site. /products and /collections are unchanged.
  redirects: async () => [
    to("/collections/all", "/shop"), to("/collections", "/shop"),
    to("/pages/rides", "/rides"), to("/pages/events", "/rides"),
    to("/pages/visit-malaga", "/visit-malaga"), to("/pages/workshop", "/workshop"),
    to("/pages/contact", "/contact"), to("/pages/enquire", "/contact"), to("/pages/faqs", "/faqs"),
  ],
};
export default config;
