const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
/** Price in cents to euros. Whole amounts drop the decimals. */
export const money = (cents: number) => (cents % 100 ? eur.format(cents / 100).replace(/(\.\d)$/, "$10") : eur.format(cents / 100));
export const km = (n: number) => `${Math.round(n)} km`;
export const metres = (n: number) => `${Math.round(n / 10) * 10} m`;
/** The address of a photo at about this width: Shopify's CDN resizes by query string, our card photos come in three sizes (scripts/build-cards.mjs). */
export const cdnImage = (src: string, width: number) =>
  src.startsWith("/img/cards/") ? src.replace(".webp", `-${width <= 160 ? 160 : width <= 640 ? 640 : 1024}.webp`)
  : src.startsWith("/") ? src : `${src}${src.includes("?") ? "&" : "?"}width=${width}`;
