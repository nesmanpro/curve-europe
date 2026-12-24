import Image from "next/image";
import type { Backdrop, Photo } from "@/lib/backdrop";
import { Ink } from "./Ink";
import { Wide } from "./Wide";

/** Long names in up to three lines of similar length. */
function wrap(title: string) {
  const words = title.match(/\([^)]*\)|\S+/g) ?? [title], n = title.length > 34 ? 3 : title.length > 15 ? 2 : 1, lines = [""];
  for (const w of words) {
    const now = lines[lines.length - 1];
    if (now && lines.length < n && now.length + w.length / 2 > title.length / n) lines.push(w); else lines[lines.length - 1] = now ? `${now} ${w}` : w;
  }
  return lines;
}

const MAX = [10.5, 6.2, 4.6]; // rem, by number of lines

/** Full screen: the studio photo with its backdrop carried on to the edges, or a scene filling the screen, and the name as large as it goes. */
export function ProductHero({ title, photo, back, price, action }: { title: string; photo?: Photo; back?: Backdrop; price: string; action: string }) {
  const lines = wrap(title), max = MAX[lines.length - 1];
  const style = { "--ar": photo ? (photo.width / photo.height).toFixed(4) : 1, "--foot": `${(lines.length * max * 0.95 + 2.8).toFixed(1)}rem`, background: back?.css } as React.CSSProperties;
  return (
    <div className="phero" data-bare={!photo || undefined} data-scene={back?.scene || undefined} data-dark-top={back?.darkTop || undefined} data-dark-foot={back?.darkFoot || undefined} style={style}>
      {photo && <div className="phero-photo"><Image src={photo.src} alt={title} fill priority sizes="100vw" /></div>}
      <div className="phero-foot">
        <Wide as="h1" lines={lines} max={max} room={62} />
        <div><p>{price}</p><a className="btn" href="#buy">{action}<Ink /></a></div>
      </div>
    </div>
  );
}
