import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { ExpeditionScene } from "@/components/ExpeditionScene";
import { RouteRide } from "@/components/RouteRide";
import { RideList } from "@/components/RideList";
import { ProductCard } from "@/components/ProductCard";
import { Strip } from "@/components/Strip";
import { TheLine } from "@/components/TheLine";
import { Ribbon } from "@/components/Ribbon";
import { Statement } from "@/components/Statement";
import { VideoHero } from "@/components/VideoHero";
import { listRides } from "@/lib/rides";
import { upcoming } from "@/content/rides";
import { getTrack } from "@/lib/gpx";
import { socialClips } from "@/lib/social";
import { products } from "@/lib/shop";
import { Ink } from "@/components/Ink";
import { Title } from "@/components/Title";

export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const bikes = products.filter((p) => p.collections.includes("complete-bikes")).slice(0, 5);
  return (
    <>
      <VideoHero />
      <Statement title="Welcome to Curve Cycling" text="Founded in 2013 in Melbourne, Australia, Curve Cycling lives and breathes bicycles that are built to explore." chips={["Free weekly rides", "Test rides in Málaga", "Road, gravel and bikepacking"]} />
      <Strip clips={socialClips()} label="Life at Casa Curve, in photos" />
      <TheLine />
      <Ribbon phrases={["Built to explore", "The future is wide", "Ride together, no drop", "Titanium and steel"]} />
      <section className="models">
        <Title text={["Titanium", "bikes"]} />
        <ul className="grid">
          {bikes.map((p) => <ProductCard key={p.handle} p={p} />)}
          <li><Link className="card-all" href="/shop"><span>See everything<br />in the shop</span><span className="round"><Arrow /></span><Ink /></Link></li>
        </ul>
      </section>
      <RouteRide track={getTrack("la-ruta-de-las-tortugas")} />
      <section className="block">
        <div className="block-head">
          <Title text="Monthly rides and events" />
          <p>Join us for one of our monthly rides in Malaga!</p>
          <Link className="btn btn-line" href="/rides">All rides and routes<Ink /></Link>
        </div>
        <RideList rides={listRides(upcoming())} />
      </section>
      <ExpeditionScene>
        <p>May 15-22 2027. A 7 day supported gravel tour, everything from beginning to end handled by Curve.</p>
        <Link className="btn" href="/expeditions/malaga-gravel-expedition">Find out more<Ink /></Link>
      </ExpeditionScene>
    </>
  );
}
