import Image from "next/image";
import type { Photo } from "@/lib/backdrop";

/** One photo across the page, then two upright side by side, and so on. Upright photos are always paired when there is another to go with. */
function rows(photos: Photo[]) {
  const out: Photo[][] = [], left = [...photos];
  while (left.length) {
    const wide = left[0].width > left[0].height * 1.05, turn = out.length > 0 && out[out.length - 1].length === 1;
    out.push(left.splice(0, left.length > 1 && (!wide || turn) ? 2 : 1));
  }
  return out;
}

export function ProductPhotos({ title, photos }: { title: string; photos: Photo[] }) {
  if (!photos.length) return null;
  let n = 1;
  return (
    <section className="shots" aria-label={`Photos of ${title}`}>
      {rows(photos).map((r) => (
        <div key={r[0].src} data-pair={r.length > 1 || undefined}>
          {r.map((x) => <Image key={x.src} src={x.src} alt={`${title}, photo ${++n}`} width={x.width} height={x.height} sizes={r.length > 1 ? "50vw" : "100vw"} />)}
        </div>
      ))}
    </section>
  );
}
