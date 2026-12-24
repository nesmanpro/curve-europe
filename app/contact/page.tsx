import type { Metadata } from "next";
import { PhotoHead } from "@/components/PhotoHead";
import { Wide } from "@/components/Wide";
export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function Contact() {
  return (
    <>
      <PhotoHead photo="DSC01370.jpg" at="50% 60%" short><Wide as="h1" lines={["Get in touch", "with us"]} max={11} /></PhotoHead>
      <section className="block contact">
        <a href="mailto:malaga@curvecycling.com"><span>Email</span>malaga@curvecycling.com</a>
        <a href="tel:+34952358501"><span>Malaga HQ landline</span>+34 952 358 501</a>
        <a href="https://wa.me/34680331444"><span>Malaga WhatsApp</span>+34 680 331 444</a>
        <a href="https://maps.app.goo.gl/ny2j7VTnvuBVhYfJ6"><span>Casa Curve</span>Calle Nerja 10, 29004, Málaga</a>
        <p>Join our community <a href="https://chat.whatsapp.com/It9XCxcy4ZlGdSxlqE7NAM?mode=gi_t">WhatsApp group</a> for news of rides, events, and what&rsquo;s coming up next! And give us a <a href="https://g.page/r/CcKvOCHmS1kzEAE/review">Google review</a> to help us grow!</p>
        <p>Looking for a shop near you? See the <a href="https://curvecycling.eu/pages/stockists-map">Curve dealers in Europe</a>. For manuals and technical help, visit the <a href="https://curvecycling.eu/pages/tech">Tech Corner</a>.</p>
      </section>
    </>
  );
}
