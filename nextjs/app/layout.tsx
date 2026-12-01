import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ViewTransitions from "./components/ViewTransitions";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const title = `${profile.name} · Founding Full-Stack Engineer, Backend & Payments`;
const description =
  "Founding engineer on a live-music marketplace that has processed $9.7M+ across 24,000+ bookings. Lead on Stripe Connect payouts, ACH, automated billing, and background jobs.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.links.site),
  title,
  description,
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/images/favicon.ico" },
      { url: "/images/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/images/icon-180x180.png",
  },
  manifest: "/images/manifest.json",
  openGraph: {
    title,
    description,
    url: profile.links.site,
    siteName: "dalvarino.net",
    type: "profile",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#15130f" },
  ],
};

/** Runs before first paint so a saved theme never flashes. */
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <meta name="view-transition" content="same-origin" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ViewTransitions />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
