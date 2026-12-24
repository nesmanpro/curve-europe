import type { Metadata } from "next";
import Link from "next/link";
import { PhotoHead } from "@/components/PhotoHead";
import { RideList } from "@/components/RideList";
import { Wide } from "@/components/Wide";
import { isUpcoming, saveTheDates, STRAVA, upcoming, WAIVER, weekly } from "@/content/rides";
import { routes } from "@/content/routes";
import { km, metres } from "@/lib/format";
import { getTrack } from "@/lib/gpx";
import { listRides } from "@/lib/rides";
import { planPath } from "@/lib/track-shape";
import { Title } from "@/components/Title";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Rides", description: "Weekly social rides in Malaga, events across Europe and routes with GPX download.", alternates: { canonical: "/rides" } };

export default function Rides() {
  const dates = saveTheDates.filter(isUpcoming);
  return (
    <>
      <PhotoHead photo="DSC01673.jpg">
        <Wide as="h1" lines={["Explore them with us", "or by yourself!"]} max={9} />
        <p>It&rsquo;s no secret Malaga is a paradise for cycling. There is enough road and gravel to keep you entertained here!</p>
      </PhotoHead>
      <section className="block">
        <div className="block-head">
          <Title text="Weekly rides in Malaga" />
          <p>All our rides are social and fun, they are inclusive, no drop and will offer a small adventure in the local Malaga suburbs. All riders and bikes are welcome!</p>
        </div>
        {weekly().map((r) => {
          const t = r.route && getTrack(r.route);
          return (
            <Link key={r.slug} href={`/rides/${r.slug}`} className="weekly">
              {t && <svg viewBox="0 0 100 100" aria-hidden><path d={planPath(t.points, 100, 6, 4)} /></svg>}
              <div>
                <h3>{r.title}</h3>
                <p>{r.summary}</p>
                <p className="weekly-when">{r.when}. {r.facts?.map(([k, v]) => `${k} ${v}`).slice(0, 2).join(", ")}</p>
              </div>
            </Link>
          );
        })}
        <p className="fine">While Curve social rides are free, we require you to <a href={WAIVER}>agree to our waiver and register here</a>. Check out our <a href={STRAVA}>Strava club</a> for weekly rides, routes and sign up to join us!</p>
      </section>
      <section className="block">
        <div className="block-head">
          <Title text="Events in Europe" />
          <p>Here you&rsquo;ll find events hosted from our Malaga HQ, as well as events all across Europe to keep in your calendar!</p>
        </div>
        <RideList rides={listRides(upcoming())} />
        {dates.length > 0 && (
          <div className="dates">
            <Title as="h3" text="Save the dates!" />
            <ul>{dates.map((d) => <li key={d.title}><b>{d.title}</b><span>{d.when}</span><span>{d.note}</span></li>)}</ul>
          </div>
        )}
      </section>
      <section className="block routes" id="routes">
        <div className="block-head">
          <Title text="Routes" />
          <p>Some of our local recommendations. Open a route to ride it on the map and download the GPX.</p>
        </div>
        <ul className="routes-grid">
          {routes.map((r) => {
            const t = getTrack(r.slug);
            return (
              <li key={r.slug}>
                <Link href={`/routes/${r.slug}`}>
                  <svg viewBox="0 0 100 100" aria-hidden><path className="bed" d={planPath(t.points, 100, 8, 4)} /><path className="run" pathLength={1} d={planPath(t.points, 100, 8, 4)} /></svg>
                  <h3>{r.title}</h3>
                  <p>{km(t.km)}, {metres(t.gain)}, {r.unpaved}% unpaved</p>
                </Link>
                <a href={`/gpx/${r.file}`} download aria-label={`Download GPX of ${r.title}`}>Download GPX</a>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
