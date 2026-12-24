import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExpeditionScene } from "@/components/ExpeditionScene";
import { RideBody, RideHead } from "@/components/RideDetail";
import { getRide, rides } from "@/content/rides";
import { Title } from "@/components/Title";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => rides.filter((r) => r.kind === "expedition").map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, r = getRide(slug);
  return { title: r?.title, description: r?.summary, alternates: { canonical: `/expeditions/${slug}` } };
}

export default async function Expedition({ params }: Props) {
  const ride = getRide((await params).slug);
  if (!ride) notFound();
  return (
    <>
      {ride.slug === "malaga-gravel-expedition" ? <ExpeditionScene as="h1"><p>{ride.when} 2027. {ride.meta}.</p></ExpeditionScene> : <RideHead ride={ride} />}
      <RideBody ride={ride} />
      {ride.included && (
        <section className="included">
          <Title text="Logistics handled by Curve" />
          <ul>{ride.included.map((x) => <li key={x}>{x}</li>)}</ul>
          <p>Rental bikes are available on request.</p>
          <Image src="https://curvecycling.eu/cdn/shop/files/DSC01883.jpg" alt="A group of Curve riders on a gravel road" width={1500} height={1000} sizes="(max-width: 900px) 100vw, 50vw" />
        </section>
      )}
    </>
  );
}
