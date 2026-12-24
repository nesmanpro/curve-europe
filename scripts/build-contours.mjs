// Draws the faint contour map behind the line from the real relief north of Málaga.
// Run after build-terrain.mjs: node scripts/build-contours.mjs
import { contours } from "d3-contour";
import { readFile, writeFile } from "node:fs/promises";
const N = 512, X0 = 284, W = 114, H = 342, K = 3, WIDTH = 1440, EVERY = 40;
const buf = await readFile("public/terrain/malaga.bin");
const src = new Int16Array(buf.buffer, buf.byteOffset, N * N);
const at = (x, y) => src[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
// Upsample with a cubic B-spline so the lines come out round, not stepped.
const b = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];
const w = W * K, h = H * K, grid = new Float64Array(w * h);
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const x = X0 + i / K, y = j / K, a = Math.floor(x), c = Math.floor(y), bx = b(x - a), by = b(y - c);
  let v = 0;
  for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) v += at(a + p - 1, c + q - 1) * bx[p] * by[q];
  grid[j * w + i] = v;
}
const s = WIDTH / w, levels = Array.from({ length: 40 }, (_, i) => (i + 1) * EVERY);
let d = "";
for (const level of contours().size([w, h]).thresholds(levels)(grid)) for (const poly of level.coordinates) for (const ring of poly) {
  if (ring.length < 30) continue; // specks
  ring.filter((_, i) => i % 3 === 0).forEach(([x, y], i) => { d += `${i ? "L" : "M"}${Math.round(x * s)} ${Math.round(y * s)}`; });
  d += "Z";
}
const m = 8; // hide the frame where contours meet the edge
await writeFile("public/terrain/contours.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m} ${m} ${WIDTH - 2 * m} ${Math.round(h * s) - 2 * m}" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="none" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>`);
console.log(Math.round(d.length / 1024), "KB");
