import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PhotoHead } from "@/components/PhotoHead";
import { ProductCard } from "@/components/ProductCard";
import { ShopNav } from "@/components/ShopNav";
import { Wide } from "@/components/Wide";
import { collections, products } from "@/lib/shop";

type Props = { params: Promise<{ handle: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => collections.map(({ handle }) => ({ handle }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { title: collections.find((c) => c.handle === handle)?.title, alternates: { canonical: `/collections/${handle}` } };
}
export default async function Collection({ params }: Props) {
  const { handle } = await params, c = collections.find((x) => x.handle === handle);
  if (!c) notFound();
  const list = products.filter((p) => p.collections.includes(handle));
  return (
    <>
      <PhotoHead photo={c.photo} at={c.at} short><Wide as="h1" lines={[c.title]} max={11} room={80} /></PhotoHead>
      <ShopNav current={handle} />
      <section className="shelf"><ul className="grid">{list.map((p, i) => <ProductCard key={p.handle} p={p} priority={i < 3} />)}</ul></section>
    </>
  );
}
