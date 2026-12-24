import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { backdrop } from "@/lib/backdrop";
import { money } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { BuyBox } from "@/components/BuyBox";
import { ProductHero } from "@/components/ProductHero";
import { ProductPhotos } from "@/components/ProductPhotos";
import { fromPrice, geometryFor, getProduct, hasRange, inStock, products } from "@/lib/shop";
import { specsFor } from "@/lib/specs";
import { Title } from "@/components/Title";

type Props = { params: Promise<{ handle: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ handle }) => ({ handle }));
const plain = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params, p = getProduct(handle);
  return { title: p?.title, description: p && (plain(p.body).slice(0, 155) || undefined), alternates: { canonical: `/products/${handle}` } };
}

/** The first paragraphs up to about 600 characters, and the rest. Only cuts between top-level blocks. */
function split(html: string) {
  if (html.length < 1100) return [html, ""];
  for (const m of html.matchAll(/<\/p>/g)) {
    const at = m.index + 4, head = html.slice(0, at);
    const open = (head.match(/<(ul|ol|table|div|blockquote)\b/g) ?? []).length - (head.match(/<\/(ul|ol|table|div|blockquote)>/g) ?? []).length;
    if (at > 500 && !open) return [head, html.slice(at).trim()];
  }
  return [html, ""];
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).handle);
  if (!p) notFound();
  const geo = geometryFor(p.handle);
  const { specs, story } = specsFor(p), [intro, rest] = split(story);
  // Beside the options goes an upright photo if there is one, and it is not shown again below.
  const others = p.images.slice(1), beside = others.find((x) => x.height > x.width * 1.05) ?? others[0] ?? p.images[0];
  // Shipping and lead times as the shop states them.
  const bike = p.collections.includes("complete-bikes"), big = bike || ["framesets", "forks"].some((c) => p.collections.includes(c)) || /^(sale-(bikes|framesets|forks)|show-bikes)$/.test(p.handle);
  const shipping = p.collections.includes("rental") ? undefined : big ? "Shipping included" : "Shipping calculated at checkout";
  const more = products.filter((x) => x.handle !== p.handle && x.images.length && x.collections.some((c) => p.collections.includes(c))).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.title, image: p.images[0]?.src, description: plain(p.body).slice(0, 500), brand: { "@type": "Brand", name: "Curve Cycling" }, offers: { "@type": "AggregateOffer", priceCurrency: "EUR", lowPrice: fromPrice(p) / 100, offerCount: p.variants.length, availability: `https://schema.org/${inStock(p) ? "InStock" : "OutOfStock"}` } };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ProductHero title={p.title} photo={p.images[0]} back={backdrop(p)} price={`${hasRange(p) ? "From " : ""}${money(fromPrice(p))}`} action={inStock(p) ? p.variants.length > 1 ? "Choose yours" : "Get yours" : "Sold out"} />
      <BuyBox p={p} photo={beside} specs={specs} shipping={shipping} lead={bike ? "Takes 3–4 weeks" : undefined} />
      {/* Sanitised to a small tag allowlist when the catalogue was imported. */}
      {story && (
        <section className="row">
          <div className="row-label"><p>Curve Cycling</p></div>
          <div>
            <Title text="The story" />
            <div className="prose" dangerouslySetInnerHTML={{ __html: intro }} />
            {rest && <details className="more"><summary className="btn btn-line">Read all of it</summary><div className="prose" dangerouslySetInnerHTML={{ __html: rest }} /></details>}
          </div>
        </section>
      )}
      <ProductPhotos title={p.title} photos={others.filter((x) => x !== beside)} />
      {geo && <section className="row geometry"><div className="row-label"><p>Sizes and measurements</p></div><div><Title text="Frame geometry" /><Image src={geo} alt={`Geometry chart for ${p.title}`} width={2000} height={1200} sizes="(max-width: 900px) 100vw, 62vw" /></div></section>}
      {more.length > 0 && <section className="models"><Title text={["Goes on the", "same rides"]} /><ul className="grid">{more.map((x) => <ProductCard key={x.handle} p={x} />)}</ul></section>}
    </>
  );
}
