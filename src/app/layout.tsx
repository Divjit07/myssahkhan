import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { SmoothScrollProvider } from "@/lib/smooth-scroll";
import { SceneCanvas } from "@/components/scenes/SceneCanvas";
import { Preloader } from "@/components/Preloader";
import { Nav } from "@/components/Nav";
import { site, socials } from "@/content/copy";
import { assets } from "@/content/assets";

// A real fashion-editorial serif (the Bodoni family is what Vogue/Bazaar-
// style mastheads are actually built from) instead of Playfair Display,
// which reads as the default "elegant template" font used everywhere.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SITE_URL = "https://myssah.com";
const DESCRIPTION =
  "Myssah — Canadian South-Asian singer and performer. Bollywood, Pakistani & Hollywood crossover. Book Myssah for weddings, corporate events, and concerts worldwide.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Myssah — Official Artist Site",
    template: "%s · Myssah",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Myssah",
    title: "Myssah — Official Artist Site",
    description: DESCRIPTION,
    images: [{ url: assets.og.image.src, width: assets.og.image.width, height: assets.og.image.height, alt: site.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Myssah — Official Artist Site",
    description: DESCRIPTION,
    images: [assets.og.image.src],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: "Nightingale of the East",
  description: DESCRIPTION,
  url: SITE_URL,
  jobTitle: "Singer, Performer",
  nationality: "Canadian",
  sameAs: socials.map((s) => s.href),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${manrope.variable} h-full antialiased`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-full bg-void text-ivory">
        <SmoothScrollProvider>
          <Preloader />
          <SceneCanvas />
          <Nav />
          <main className="relative">{children}</main>
        </SmoothScrollProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
