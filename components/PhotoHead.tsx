import Image from "next/image";

/** Page heading over a photo, in white, with the photo darkened where the menu and the text sit. */
export function PhotoHead({ photo, at, short, children }: { photo: string; at?: string; short?: boolean; children: React.ReactNode }) {
  return (
    <div className="head head-main head-photo" data-short={short || undefined}>
      <Image src={`https://curvecycling.eu/cdn/shop/files/${photo}`} alt="" fill priority sizes="100vw" style={{ objectPosition: at }} />
      <div>{children}</div>
    </div>
  );
}
