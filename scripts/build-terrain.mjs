// Builds public/terrain/malaga.bin (Int16 metres, row-major from the NW corner) from the
// open "Terrain Tiles" dataset. Run `npm run terrain` again if routes leave this area.
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";

const CENTER = { lat: 36.8, lon: -4.543 };
const SIZE_KM = 54;
const N = 512;
const Z = 11;

const mx = (lon) => (lon + 180) / 360;
const my = (lat) => (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2;
const span = SIZE_KM / (40075.017 * Math.cos((CENTER.lat * Math.PI) / 180));
const x0 = mx(CENTER.lon) - span / 2;
const y0 = my(CENTER.lat) - span / 2;

const T = 2 ** Z;
const tx0 = Math.floor(x0 * T), tx1 = Math.floor((x0 + span) * T);
const ty0 = Math.floor(y0 * T), ty1 = Math.floor((y0 + span) * T);
const W = (tx1 - tx0 + 1) * 256, H = (ty1 - ty0 + 1) * 256;
const grid = new Float32Array(W * H);

const jobs = [];
for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) jobs.push([tx, ty]);
await Promise.all(jobs.map(async ([tx, ty]) => {
  const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${tx}/${ty}.png`);
  if (!res.ok) throw new Error(`Tile ${tx}/${ty}: ${res.status}`);
  const raw = await sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().raw().toBuffer();
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const i = (y * 256 + x) * 3;
    grid[((ty - ty0) * 256 + y) * W + (tx - tx0) * 256 + x] = raw[i] * 256 + raw[i + 1] + raw[i + 2] / 256 - 32768;
  }
}));

const sample = (px, py) => {
  const x = Math.min(Math.max(px, 0), W - 1.001), y = Math.min(Math.max(py, 0), H - 1.001);
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const g = (a, b) => grid[b * W + a];
  return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v;
};
const out = new Int16Array(N * N);
let min = Infinity, max = -Infinity;
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  const px = ((x0 + (c / (N - 1)) * span) * T - tx0) * 256 - 0.5;
  const py = ((y0 + (r / (N - 1)) * span) * T - ty0) * 256 - 0.5;
  const v = sample(px, py);
  out[r * N + c] = Math.round(v);
  min = Math.min(min, v); max = Math.max(max, v);
}
await mkdir("public/terrain", { recursive: true });
await writeFile("public/terrain/malaga.bin", Buffer.from(out.buffer));
await writeFile("content/terrain.json", JSON.stringify({ n: N, sizeKm: SIZE_KM, x0, y0, span }) + "\n");
console.log(`${jobs.length} tiles, ${N}x${N}, ${min.toFixed(0)} to ${max.toFixed(0)} m`);
