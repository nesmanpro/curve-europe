import type { Metadata } from "next";
import Image from "next/image";
import { PhotoHead } from "@/components/PhotoHead";
import { Wide } from "@/components/Wide";
import { Ink } from "@/components/Ink";
import { Title } from "@/components/Title";
export const metadata: Metadata = { title: "Workshop", description: "Servicing and repairs for all bikes, regardless of the brand, at Casa Curve in Málaga.", alternates: { canonical: "/workshop" } };

// Each package adds to the one before it.
const packages = [
  { name: "Day Tripper", price: 65, why: "If you ride your bike regularly and want it performing its best, then we suggest booking in your bike for this level of work around 3-4 times a year at regular intervals, or a week or so prior to an anticipated ride.", plus: "", jobs: ["Wipe down", "Tune gears", "Lube chain", "Brake alignment", "Frame wear check", "Nut and bolt safety check", "Headset check and reset accordingly", "Tyre pressure check and inflation", "Drivetrain wear check/chain check", "Tyre wear and damage check", "Brake pad and rotor check"] },
  { name: "Flash Packer", price: 100, why: "If it has been some time between servicing, a little more than a simple tune up may be needed. We suggest this level of work is completed 1-2 times a year to keep your bike running reliably, especially if you are about to embark on a multi-day cycling adventure.", plus: "All of Day Tripper jobs plus", jobs: ["Tyre sealant check and top up (tyres still mounted)", "Drop out fork for a headset clean, regrease and reinstall"] },
  { name: "Bike Packer", price: 165, why: "The additional tasks completed in this level of service should be done every 18-24 months. More frequently if you ride in wet and gritty conditions as moisture ingress is likely causing some unseen wear and tear to your cranks and wheels.", plus: "All of Flash Packer jobs plus", jobs: ["Crank removal, clean, regrease and reinstall", "Wheel true F&R with a drop of lubricant per nipple"] },
  { name: "Overlander", price: 225, why: "This level of service leaves no part untouched. It's basically like being handed back a new bike and you should treat yourself (and your bike) to this level of attention every 24-36 months.", plus: "All of Bike Packer jobs plus", jobs: ["Tyre removal or new tyre installation with fresh doses of tubeless sealant", "Removal and re-installation of bottom bracket and hub ratchet overhaul", "Bike bath"] },
];
const extras: [string, [string, string][]][] = [
  ["Additional services", [["Shifter battery replacement for SRAM AXS, per shifter", "€5"], ["Sundries: lubricants, greases, cleaners, solvents etc. (charge for every job)", "€5"], ["Brake pad installation, per end", "€10"], ["Cable change, per cable (gear or brake)", "€10"], ["Tape bars", "€15"], ["Wheels installation, new wheels to existing bike (needs to be pre-arranged)", "€15"], ["Brake bleed, per end", "€20"], ["Fit supplied tyres, road and gravel 700x25-700x45", "€25"], ["Fit supplied tyres, off-road 27.5 x 2.0-2.35 / 29 x 2.0-3.0", "€30"], ["Bottom bracket replacement", "€30"], ["Bike bath", "€30"], ["Wheel true and re-tensioning, per wheel", "€35"], ["Wheel build, per wheel", "€60"], ["Rohloff hub & gearbox servicing (incl Pinion)", "Contact us"], ["Metal frame repairs", "Contact us"]]],
  ["Bike boxing/unboxing", [["Cardboard bike box (subject to availability)", "€15"], ["Bike packing (box not included)", "€35"], ["Unbox + build", "€35"], ["New bike non-Curve box build", "€35"]]],
  ["KEVAN shuttle bus services", [["Airport transfer (one way to or from airport/CBD)", "€30"], ["Airport luggage drop (we meet you at the airport with your luggage)", "€30"], ["Granada or hotel drop off/pick up", "On request"]]],
];

export default function Workshop() {
  return (
    <>
      <PhotoHead photo="DSC05749.jpg"><Wide as="h1" lines={["Smooth, silent and", "trouble free"]} max={10} /><p>Whether it&rsquo;s your Sunday road racer, gravel grinder or MTB trail bike, our workshop is now open to all bikes, regardless of the brand, for servicing and repairs.</p></PhotoHead>
      <section className="split">
        <Image src="https://curvecycling.eu/cdn/shop/files/TCR_x_CURVE_Malaga_Training_Camp-5.jpg" alt="A Curve mechanic working on a wheel" width={1500} height={1000} sizes="(max-width: 900px) 100vw, 55vw" />
        <div>
          <p>From regular check-ups to pre-adventure overhauls, we can undertake maintenance work on the majority of bikes in-house, with the exception of welding/carbon repairs, resprays, some suspension products and some quality exclusions. The latter can be coordinated with our partners accordingly.</p>
          <p>Be sure to mention the bike model/part name when getting in contact so that we can best help with your service.</p>
          <a className="btn" href="mailto:malaga@curvecycling.com?subject=Workshop%20booking">Book your service<Ink /></a>
        </div>
      </section>
      <section className="block">
        <Title className="section-title" text="Our service packages" />
        <ol className="packages">
          {packages.map((p) => (
            <li key={p.name}><Title as="h3" text={p.name} /><p className="packages-price">€{p.price} <small>+ parts</small></p><p>{p.why}</p><div>{p.plus && <p><b>{p.plus}</b></p>}<ul>{p.jobs.map((j) => <li key={j}>{j}</li>)}</ul></div></li>
          ))}
        </ol>
      </section>
      <section className="block prices">
        {extras.map(([t, rows]) => <div key={t}><Title text={t} /><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>)}
      </section>
    </>
  );
}
