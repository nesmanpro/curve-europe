// For each product's first photo: the usual colour along its top edge, down its two sides, and along its bottom edge.
// Cards and product pages paint these around the photo so its studio backdrop seems to go on. Medians, so a logo or a wheel at the edge doesn't count.
// Usage: npm run backdrops   (after changing content/products.json)
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const products = JSON.parse(await readFile("content/products.json", "utf8")).filter((p) => p.images.length);
const mid = (px) => [0, 1, 2].map((c) => px.map((p) => p[c]).sort((a, b) => a - b)[px.length >> 1]);
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
const out = {}, queue = [...products];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let p; (p = queue.shift()); ) {
    const src = p.images[0].src, res = await fetch(`${src}${src.includes("?") ? "&" : "?"}width=240`);
    if (!res.ok) throw new Error(`${p.handle}: ${res.status}`);
    const { data, info: { width: w, height: h } } = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: "#fff" }).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
    const area = (x0, x1, y0, y1) => { const px = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.push([...data.subarray((y * w + x) * 3, (y * w + x) * 3 + 3)]); return px; };
    const e = 4, n = 12, off = (px, m) => px.map((q) => Math.abs(q[1] - m[1])).sort((a, b) => a - b)[Math.floor(px.length * 0.8)];
    let noise = 0;
    const side = (x0, x1) => Array.from({ length: n }, (_, i) => { const px = area(x0, x1, Math.floor((i * h) / n), Math.floor(((i + 1) * h) / n)), m = mid(px); noise += off(px, m) / (2 * n + 2); return hex(m); });
    const flat = (y0, y1) => { const px = area(0, w, y0, y1), m = mid(px); noise += off(px, m) / (2 * n + 2) * 3; return hex(m); };
    // Studio backdrops are smooth along the edge. Anything else (a street, a hill, a painted wall) is a scene and is shown edge to edge instead.
    const b = { top: flat(0, e), bottom: flat(h - e, h), left: side(0, e), right: side(w - e, w) };
    const tint = mid(area(0, w, 0, e)), scene = noise > 15 || Math.max(...tint) - Math.min(...tint) > 45;
    out[p.handle] = scene ? { ...b, scene } : b;
  }
}));
await writeFile("content/backdrops.json", JSON.stringify(Object.fromEntries(Object.entries(out).sort())).replace(/\},/g, "},\n") + "\n");
console.log(`${Object.keys(out).length} backdrops`);
