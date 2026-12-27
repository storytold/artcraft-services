import type { Metadata, Viewport } from "next";
import {
  Archivo,
  Instrument_Serif,
  Inter,
  Geist_Mono,
} from "next/font/google";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";
import SiteSnow from "@/components/site-snow";
import IntroConductor from "@/components/intro-conductor";
import LandingContext from "@/components/landing-context";
import Analytics from "@/components/analytics";
import MotionProvider from "@/components/motion-provider";
import ScrollRuler from "@/components/ruler/scroll-ruler";
import TunerPanel from "@/components/dev/tuner-panel";
import { CRAFTING_APPS_COUNT_WORD } from "@/lib/crafting-apps";
import { fetchStarCounts } from "@/lib/github-stars";
import { SITE_URL } from "@/lib/links";
import "./globals.css";

// Display face: variable Archivo with its width axis loaded — headings run
// slightly expanded (font-stretch) for the industrial-grotesque look, and
// the hero wordmark renders the same family at its poster extreme
// (wght 900 / wdth 125%, the Archivo Black look) so the ruler's hero flip
// can interpolate weight and width down to the heading setting. A separate
// Archivo Black cut could never interpolate.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  axes: ["wdth"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const DESCRIPTION = `ArtCraft builds capable open source tools: ${CRAFTING_APPS_COUNT_WORD.toLowerCase()} native Crafting Apps and ArtCraft Studio, our AI image and video app.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ArtCraft - Capable open source tools",
    template: "%s - ArtCraft",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ArtCraft",
    title: "ArtCraft — Capable open source tools",
    description: DESCRIPTION,
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: "/artcraft-icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f1ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ArtCraft",
  applicationCategory: "DesignApplication",
  operatingSystem: "macOS, Windows, Web",
  description: DESCRIPTION,
  url: SITE_URL,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "ArtCraft", url: SITE_URL },
};

// Applies the stored theme before first paint so neither theme flashes.
// System preference is the default; an explicit user choice is persisted
// as "light" | "dark" under this key by the navbar toggle. Also stamps
// data-intro when the intro will play (JS + motion allowed), so the
// wordmark letters are CSS-hidden BEFORE first paint — without it, the
// full word flashes for the frames between paint and hydration, then
// snaps into the logo-only formation start.
//
// Also reloads on back/forward-cache restores (pageshow with persisted):
// a bfcache-restored page thaws with its WebGL context discarded in some
// browsers, leaving a dead galaxy canvas — a reload swaps it for a clean
// load, and the intro is seen-flagged by then so it comes back settled.
// (The Firefox back-navigation hydration failure was a different bug:
// Next's router crashed on back_forward loads — "Router action dispatched
// before initialization" — fixed by the Next 16.2.12 patch bump.)
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("artcraft-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","");}}catch(e){}addEventListener("pageshow",function(e){if(e.persisted)location.reload();});})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${instrumentSerif.variable} ${inter.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <SiteSnow />
        <MotionProvider>
          {/* First child: its effect must run before every intro consumer
              (the ruler cascade reads introClock.scale at mount). */}
          <IntroConductor />
          <SiteNav starCounts={await fetchStarCounts()} />
          <main id="main">{children}</main>
          <SiteFooter />
          <ScrollRuler />
        </MotionProvider>
        <TunerPanel />
        <LandingContext />
        <Analytics />
      </body>
    </html>
  );
}
