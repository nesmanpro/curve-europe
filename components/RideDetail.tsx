import Image from "next/image";
import Link from "next/link";
import type { Ride } from "@/content/rides";
import { WAIVER } from "@/content/rides";
import { routes } from "@/content/routes";
import { getTrack } from "@/lib/gpx";
import { RouteViewer } from "./RouteViewer";
import { Wide } from "./Wide";
import { Ink } from "./Ink";

export function RideBody({ ride }: { ride: Ride }) {
  const route = routes.find((r) => r.slug === ride.route);
  return (
    <>
      <section className="detail">
        <div className="detail-text">
          {ride.body.map((p, i) => <p key={i} className={i === 0 ? "lead" : undefined}>{p}</p>)}
        </div>
        <aside className="detail-side">
          <dl>
            <div><dt>When</dt><dd>{ride.when}</dd></div>
            {ride.meta && !route && <div><dt>Ride</dt><dd>{ride.meta}</dd></div>}
            {route && <div><dt>Surface</dt><dd>{route.surface}, {route.unpaved}% unpaved</dd></div>}
            {ride.facts?.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {ride.signup && <a className="btn btn-wide" href={ride.signup.href}>{ride.signup.label}<Ink /></a>}
          {(ride.kind === "social" || ride.kind === "weekly") && <p className="fine">While Curve social rides are free, we require you to <a href={WAIVER}>agree to our waiver and register here</a>.</p>}
          {!route && <p className="fine">The GPX for this one isn&rsquo;t published yet. <Link href="/rides#routes">See the routes you can download now</Link>.</p>}
        </aside>
      </section>
      {route && <RouteViewer track={getTrack(route.slug)} file={route.file} title={route.title} />}
    </>
  );
}

export function RideHead({ ride }: { ride: Ride }) {
  const words = ride.title.split(" "), lines: string[] = [];
  for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + " " + w).length <= 14) lines[lines.length - 1] = `${l} ${w}`; else lines.push(w); }
  return (
    <div className="ride-head">
      {ride.image && <Image src={ride.image} alt="" fill priority sizes="100vw" />}
      <Wide as="h1" lines={lines} max={11} />
    </div>
  );
}
