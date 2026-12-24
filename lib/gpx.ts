import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { routes } from "@/content/routes";

/** [lat, lon, elevation m, distance km] */
export type TrackPoint = [number, number, number, number];
export type Track = { points: TrackPoint[]; km: number; gain: number; high: number; loop: boolean };

const R = 6371.0088;
const rad = (d: number) => (d * Math.PI) / 180;
const haversine = (a: number[], b: number[]) => {
  const s = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};

export function parseGpx(xml: string, samples = 900): Track {
  const raw: TrackPoint[] = [];
  let km = 0;
  for (const m of xml.matchAll(/<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>/g)) {
    const lat = Number(/\blat=["']([^"']+)/.exec(m[1])?.[1]);
    const lon = Number(/\blon=["']([^"']+)/.exec(m[1])?.[1]);
    const ele = Number(/<ele>\s*([^<]+)/.exec(m[2])?.[1] ?? 0);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const prev = raw[raw.length - 1];
    if (prev) km += haversine(prev, [lat, lon]);
    raw.push([lat, lon, Number.isFinite(ele) ? ele : 0, km]);
  }
  if (raw.length < 2) throw new Error("GPX has no track points");

  // Climbing: only count a rise once it exceeds the noise in the elevation data.
  const NOISE = 5;
  let gain = 0, ref = raw[0][2];
  for (const p of raw) {
    if (p[2] - ref >= NOISE) { gain += p[2] - ref; ref = p[2]; }
    else if (p[2] < ref) ref = p[2];
  }

  // Even spacing by distance, so progress 0..1 means the same thing everywhere.
  const points: TrackPoint[] = [];
  let j = 0;
  for (let i = 0; i < samples; i++) {
    const d = (i / (samples - 1)) * km;
    while (j < raw.length - 2 && raw[j + 1][3] < d) j++;
    const a = raw[j], b = raw[j + 1];
    const t = b[3] === a[3] ? 0 : Math.min(1, Math.max(0, (d - a[3]) / (b[3] - a[3])));
    points.push([+(a[0] + (b[0] - a[0]) * t).toFixed(6), +(a[1] + (b[1] - a[1]) * t).toFixed(6), +(a[2] + (b[2] - a[2]) * t).toFixed(1), +d.toFixed(3)]);
  }
  return { points, km, gain, high: Math.max(...raw.map((p) => p[2])), loop: haversine(raw[0], raw[raw.length - 1]) < 0.5 };
}

const cache = new Map<string, Track>();
export function getTrack(slug: string): Track {
  const hit = cache.get(slug);
  if (hit) return hit;
  const entry = routes.find((r) => r.slug === slug);
  if (!entry) throw new Error(`Unknown route "${slug}"`);
  const track = parseGpx(readFileSync(path.join(process.cwd(), "public/gpx", entry.file), "utf8"));
  cache.set(slug, track);
  return track;
}
