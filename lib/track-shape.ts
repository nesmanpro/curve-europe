/** Flat SVG outlines of a track: plan view and elevation profile. */
type P = readonly [number, number, number, number];

export function planPath(points: readonly P[], size = 100, pad = 6, step = 4) {
  const k = Math.cos((points[0][0] * Math.PI) / 180);
  const xs = points.map((p) => p[1] * k), ys = points.map((p) => -p[0]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const s = (size - pad * 2) / Math.max(w, h);
  const ox = (size - w * s) / 2, oy = (size - h * s) / 2;
  return points
    .filter((_, i) => i % step === 0 || i === points.length - 1)
    .map((_, i, a) => { const n = i === a.length - 1 ? points.length - 1 : i * step; return `${i ? "L" : "M"}${(ox + (xs[n] - x0) * s).toFixed(1)} ${(oy + (ys[n] - y0) * s).toFixed(1)}`; })
    .join("");
}

export function profile(points: readonly P[], w: number, h: number, pad = 0) {
  const top = Math.max(120, ...points.map((p) => p[2])), km = points[points.length - 1][3];
  const x = (p: P) => (p[3] / km) * w, y = (p: P) => h - pad - (Math.max(0, p[2]) / top) * (h - pad * 2);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p).toFixed(1)} ${y(p).toFixed(1)}`).join("");
  return { line, area: `${line}L${w} ${h}L0 ${h}Z`, top };
}
