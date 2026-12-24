import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type Clip = { src: string; poster?: string };
/** What `npm run social` left in public/img/rrss/web, in order. A video's poster is the .jpg next to it. */
export function socialClips(): Clip[] {
  const dir = join(process.cwd(), "public/img/rrss/web"), url = (f: string) => `/img/rrss/web/${f}`;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.(webp|mp4)$/.test(f)).sort().map((f) => (f.endsWith(".mp4") ? { src: url(f), poster: url(f.replace(/mp4$/, "jpg")) } : { src: url(f) }));
}
