import data from "@/content/backdrops.json";
import standIns from "@/content/stand-ins.json";
import type { Product } from "./shop";

export type Photo = { src: string; width: number; height: number };
export type Backdrop = { css: string; scene: boolean; darkTop: boolean; darkFoot: boolean };
type Edges = { top: string; bottom: string; left: string[]; right: string[]; scene?: boolean };
const light = (hex: string) => [1, 3, 5].reduce((n, i, k) => n + parseInt(hex.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k], 0);

/** A background that continues the product's first photo, which sits between --t and --b (set in CSS): its left edge on the left half, its right edge on the right. See scripts/build-backdrops.mjs. */
export function backdrop(p: Product): Backdrop | undefined {
  const e = (data as Record<string, Edges>)[p.handle] ?? (standIns as Record<string, { backdrop: Edges }>)[p.handle]?.backdrop;
  if (!e) return undefined;
  const half = (side: string[], at: string) => `linear-gradient(${e.top} var(--t), ${side.map((x, i) => `${x} calc(var(--t) + (var(--b) - var(--t)) * ${((i + 0.5) / side.length).toFixed(3)})`).join(", ")}, ${e.bottom} var(--b)) ${at} / 50.2% 100% no-repeat`;
  return { css: `${half(e.left, "0 0")}, ${half(e.right, "100% 0")}`, scene: !!e.scene, darkTop: light(e.top) < (e.scene ? 150 : 105), darkFoot: light(e.bottom) < 118 };
}
