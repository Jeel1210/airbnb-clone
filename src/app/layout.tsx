import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

/**
 * Font substitution — decided in Phase 2 (docs/design-system.md §3.2).
 *
 * The reference renders in Airbnb Cereal VF, a proprietary typeface whose
 * redistribution licence could not be confirmed, so it is NOT bundled. Cereal
 * is still named first in the stack: on a machine where it is installed the
 * page renders identically at zero redistribution risk. Everywhere else it
 * falls through to Manrope (SIL OFL 1.1), which measured closest to the
 * verified Cereal h1 advance of 602.2px — a delta of -0.94%.
 */
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "Romantic Jacuzzi 1BHK Candolim | Mirashya UG10 - Serviced apartments for Rent in Candolim, Goa, India - Airbnb",
  description:
    "Entire serviced apartment in Candolim, India. 3 guests · 1 bedroom · 1 bed · 1 bathroom.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
