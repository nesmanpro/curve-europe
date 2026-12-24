// Lightens the photos and videos in public/img/rrss for the strip on the home page. The originals are left alone.
// Usage: npm run social   (needs ffmpeg for the videos)
import { execFile } from "node:child_process";
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile), from = "public/img/rrss", to = join(from, "web");
const PHOTO = /\.(jpe?g|png|webp|avif)$/i, VIDEO = /\.(mp4|mov|webm)$/i;
await rm(to, { recursive: true, force: true }); // only ever holds what this script writes
await mkdir(to);
const files = (await readdir(from)).filter((f) => PHOTO.test(f) || VIDEO.test(f)).sort();
const kb = async (p) => Math.round((await stat(p)).size / 1024);
let before = 0, after = 0;
await Promise.all(files.map(async (f, i) => {
  const src = join(from, f), id = f.slice(0, -extname(f).length).replace(/^SaveClip\.App_/, "").replace(/[^a-z0-9]/gi, "").slice(0, 10).toLowerCase();
  const out = join(to, `${String(i + 1).padStart(2, "0")}-${id}`), made = [];
  if (VIDEO.test(f)) {
    await run("ffmpeg", ["-v", "error", "-y", "-i", src, "-an", "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${out}.mp4`]);
    await run("ffmpeg", ["-v", "error", "-y", "-i", `${out}.mp4`, "-frames:v", "1", "-q:v", "5", `${out}.jpg`]);
    made.push(`${out}.mp4`, `${out}.jpg`);
  } else {
    await sharp(src).rotate().resize({ width: 960, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`${out}.webp`);
    made.push(`${out}.webp`);
  }
  const [was, ...now] = await Promise.all([src, ...made].map(kb));
  before += was; after += now.reduce((a, b) => a + b, 0);
}));
console.log(`${files.length} files, ${before} KB -> ${after} KB`);
