import "server-only";
import type { Ride } from "@/content/rides";
import type { ListedRide } from "@/components/RideList";
import { getTrack } from "./gpx";
import { km, metres } from "./format";
import { planPath } from "./track-shape";

/** Trims rides for the client and fills distance, climbing and shape from the GPX. */
export const listRides = (rides: Ride[]): ListedRide[] =>
  rides.map(({ slug, title, when, meta, summary, image, kind, route }) => {
    const t = route ? getTrack(route) : undefined;
    return { slug, title, when, summary, image, kind, meta: meta ?? (t && `${km(t.km)}, ${metres(t.gain)}`), shape: t && planPath(t.points, 100, 8, 8) };
  });
