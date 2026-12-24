import type { Metadata, Viewport } from "next";
import { Jost, Onest } from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Shell } from "@/components/Shell";
import { brandFonts } from "@/lib/fonts";
import "./colors.css";
import "./globals.css";
import "./pages.css";

const poster = Jost({ subsets: ["latin", "latin-ext"], weight: "800", variable: "--font-poster" });
const text = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-text" });

export const metadata: Metadata = {
  metadataBase: new URL("https://curvecycling.eu"),
  title: { default: "Curve Cycling Europe | Titanium And Steel Road & Gravel Bikes", template: "%s | Curve Cycling Europe" },
  description: "Curve Cycling lives and breathes bicycles that are built to explore. Shop, weekly rides, routes and expeditions from our European HQ in Malaga, Spain.",
  openGraph: { siteName: "Curve Cycling Europe", type: "website", images: ["https://curvecycling.eu/cdn/shop/files/Curve_Malaga_Grand_Opening_Weekend-84.jpg?width=1200"] },
};
export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poster.variable} ${text.variable}`}>
      <head><style dangerouslySetInnerHTML={{ __html: brandFonts() }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer />
        <Shell />
      </body>
    </html>
  );
}
