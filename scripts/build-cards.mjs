// Light copies of the edited product photos for the cards. Reads fotos-bicis-home (local only, not in the repo):
// N-<product handle>-1-principal.png is the card's first photo, N-<product handle>-2-hover.png the one behind the marker.
// Usage: npm run cards
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import sharp from "sharp";

const from = "fotos-bicis-home", to = "public/img/cards", cards = {};
await mkdir(to, { recursive: true });
let before = 0, after = 0;
await Promise.all((await readdir(from)).sort().map(async (f) => {
  const m = f.match(/^\d+-(.+)-([12])-(?:principal|hover)\.png$/);
  if (!m) { if (f.endsWith(".png")) console.warn(`Skipped, no product in its name: ${f}`); return; }
  const [, handle, n] = m, name = `${handle}-${n}`, src = `${from}/${f}`;
  // The widths lib/format.ts chooses from.
  const made = await Promise.all([160, 640, 1024].map((w) => sharp(src).resize(w, w, { fit: "cover" }).webp({ quality: 76 }).toFile(`${to}/${name}-${w}.webp`)));
  (cards[handle] ??= {})[n === "1" ? "first" : "second"] = `/img/cards/${name}.webp`;
  before += (await stat(src)).size; after += made[2].size;
}));
await writeFile("content/cards.json", JSON.stringify(Object.fromEntries(Object.entries(cards).sort()), null, 1) + "\n");
console.log(`${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
