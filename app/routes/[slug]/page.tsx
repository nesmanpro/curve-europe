import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteViewer } from "@/components/RouteViewer";
import { rides } from "@/content/rides";
import { routes } from "@/content/routes";
import { getTrack } from "@/lib/gpx";
import { Ink } from "@/components/Ink";
import { Title } from "@/components/Title";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => routes.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, r = routes.find((x) => x.slug === slug);
  return { title: r && `${r.title} route and GPX`, description: r?.description[0], alternates: { canonical: `/routes/${slug}` } };
}

export default async function RoutePage({ params }: Props) {
  const { slug } = await params, r = routes.find((x) => x.slug === slug);
  if (!r) notFound();
  const ride = rides.find((x) => x.route === slug);
  return (
    <>
      <div className="route-first"><RouteViewer track={getTrack(slug)} file={r.file} title={r.title} /></div>
      <section className="detail">
        <div className="detail-text"><Title as="h1" text={r.title} />{r.description.map((p) => <p key={p}>{p}</p>)}</div>
        <aside className="detail-side">
          <dl><div><dt>Surface</dt><dd>{r.surface}, {r.unpaved}% unpaved</dd></div></dl>
          {ride && <Link className="btn btn-wide" href={`/rides/${ride.slug}`}>Ride it with us<Ink /></Link>}
          <Link className="btn btn-line btn-wide" href="/rides#routes">All routes<Ink /></Link>
        </aside>
      </section>
    </>
  );
}
