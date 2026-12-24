import type { Metadata } from "next";
import Link from "next/link";
import { ExpeditionScene } from "@/components/ExpeditionScene";
import { RideList } from "@/components/RideList";
import { upcoming } from "@/content/rides";
import { listRides } from "@/lib/rides";
import { Ink } from "@/components/Ink";
import { Title } from "@/components/Title";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Expeditions", description: "Supported gravel tours and training camps from Curve's European HQ in Malaga.", alternates: { canonical: "/expeditions" } };

export default function Expeditions() {
  const trips = upcoming().filter((r) => r.kind !== "social");
  return (
    <>
      <ExpeditionScene as="h1">
        <p>May 15-22 2027. A 7 day supported gravel tour, everything from beginning to end handled by Curve.</p>
        <Link className="btn" href="/expeditions/malaga-gravel-expedition">Find out more<Ink /></Link>
      </ExpeditionScene>
      <section className="block">
        <div className="block-head">
          <Title text="Trips from Malaga" />
          <p>Looking further than Andalusia? Curve also runs expeditions around the world from Melbourne.</p>
          <a className="btn btn-line" href="https://www.curvecycling.com/pages/curve-expeditions">Curve Expeditions worldwide<Ink /></a>
        </div>
        <RideList rides={listRides(trips)} />
      </section>
    </>
  );
}
