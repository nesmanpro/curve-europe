import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wide } from "@/components/Wide";
import { Ink } from "@/components/Ink";
import { Title } from "@/components/Title";
export const metadata: Metadata = { title: "Visit Málaga", description: "Casa Curve is a bikepackers oasis: showers, bike wash, workshop, rentals and airport transfers, ten minutes from Málaga airport.", alternates: { canonical: "/visit-malaga" } };
const cdn = (f: string) => `https://curvecycling.eu/cdn/shop/files/${f}`;

export default function Visit() {
  return (
    <>
      <div className="ride-head"><Image src={cdn("DSC00751.jpg")} alt="" fill priority sizes="100vw" /><Wide as="h1" lines={["Curve's home", "in Europe"]} max={11} /></div>
      <section className="detail">
        <div className="detail-text">
          <Title text="Why did we choose Málaga?" />
          <p className="lead">We love the riding in Málaga. We&rsquo;ve ridden all over the world and just love it here. Quiet roads, mountainous riding, an excellent mix of gravel and road. All with a lovely local culture.</p>
          <Title text="Travelling with your bike?" />
          <p>We know all too well how incredible travelling by bike can be. But sometimes travelling with your bike before/after a tour can be overwhelming, especially if you&rsquo;re unfamiliar with the area.</p>
          <p>Located a stones&rsquo; throw from the airport, a short ride to the center and just off the trails, Casa Curve welcomes all bikepackers and travelling cyclists alike with everything you could need before or after your cycling adventure! Looking for a safe place to assemble your bike, store your box, and dial the last details of your route? We&rsquo;ve got your back!</p>
          <p>Finish your tour hassle free, ride your bike in to Casa Curve and forget all the logistical worries. Enjoy Málaga downtown and we&rsquo;ll take care of the rest!</p>
        </div>
        <aside className="detail-side">
          <dl>
            <div><dt>Where</dt><dd><a href="https://maps.app.goo.gl/ny2j7VTnvuBVhYfJ6">Calle Nerja 10, 29004, Málaga</a></dd></div>
            <div><dt>Monday - Thursday</dt><dd>09.00 - 17.00</dd></div>
            <div><dt>Friday</dt><dd>09.00 - 16.00</dd></div>
            <div><dt>Saturday</dt><dd>10.00 - 16.00</dd></div>
          </dl>
          <p className="fine">Our Malaga Adventure Dojo is located only 10 minutes drive from the airport. The ride out from the centro historico is approximately 25 minutes. When the gravel is dry (most of the year) you can simply follow the beach, then turn onto the gravel path by the Guadalhorce river which takes you right to our door!</p>
        </aside>
      </section>
      <section className="packs">
        <div><Title text="DIY package" /><p className="packs-price">€35</p><ul><li>Shower (towel provided by Curve)</li><li>Self-service of bike wash &amp; work stand</li><li>Coffee, tea and filtered water</li><li>Fast WiFi</li><li>Bike box storage (if you drop and return)</li></ul><p>Extra: €15 for a cardboard box, €30 for a KEVAN airport transfer (up to 4 people and 4 bikes!)</p></div>
        <div><Title text="Deluxe package" /><p className="packs-price">€150</p><ul><li>Bike drop off</li><li>Day tripper service package</li><li>Airport transfer</li><li>Full use of showroom facilities including WiFi, coffee, tea, snacks, shower (inc towel!)</li><li>Your bike carefully packed and boxed by our workshop for transfer to airport or hotel</li></ul></div>
        <p>Shuttle services outside of Malaga CBD can be arranged, at an additional cost. <a className="btn" href="https://curvecycling.eu/products/casa-curve-bike-travel-services">Book now<Ink /></a></p>
      </section>
      <section className="split">
        <Image src={cdn("DSC01673.jpg")} alt="Riders gathered inside Casa Curve" width={1500} height={1000} sizes="(max-width: 900px) 100vw, 55vw" />
        <div>
          <Title text="Demo a Curve in Europe" />
          <p>Our Malaga showroom has all of our wonderful creations on display. Come and take a look, or get yourself sized up for your new dream machine. We also have a full demo fleet of all our favourite machines, including Kevin, Belgie, GMX+ and more! We will take you for a ride and introduce you to the wonders of metal bikes!</p>
          <Link className="btn" href="/products/rent-a-curve-in-malaga">Rent a Curve<Ink /></Link>
        </div>
      </section>
    </>
  );
}
