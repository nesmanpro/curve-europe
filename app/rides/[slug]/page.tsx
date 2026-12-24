import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RideBody, RideHead } from "@/components/RideDetail";
import { getRide, rides } from "@/content/rides";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => rides.filter((r) => r.kind !== "expedition").map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, r = getRide(slug);
  return { title: r?.title, description: r?.summary, alternates: { canonical: `/rides/${slug}` } };
}

export default async function RidePage({ params }: Props) {
  const ride = getRide((await params).slug);
  if (!ride) notFound();
  const ld = ride.start && {
    "@context": "https://schema.org", "@type": "SportsEvent", name: ride.title, startDate: ride.start, endDate: ride.end ?? ride.start,
    description: ride.summary, image: ride.image, organizer: { "@type": "Organization", name: "Curve Cycling Europe", url: "https://curvecycling.eu" },
    location: { "@type": "Place", name: "Casa Curve", address: "Calle Nerja 10, 29004, Málaga" },
  };
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />}
      <RideHead ride={ride} />
      <RideBody ride={ride} />
    </>
  );
}
