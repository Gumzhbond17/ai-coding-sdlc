import type { Metadata } from "next";
import { Google_Sans, Quicksand } from "next/font/google";
import "./globals.css";

// Self-hosted at build time (no runtime request to Google). Same axes as the
// Google Fonts URL in DESIGN.md: Google Sans ital + opsz 17–18 + wght 400–700, Quicksand wght 300–700.
const googleSans = Google_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  // next/font has no metric overrides for Google Sans yet, so fall back to the system stack unadjusted.
  adjustFontFallback: false,
  fallback: ["-apple-system", "Segoe UI", "Roboto", "Arial", "sans-serif"],
  variable: "--font-google-sans",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-quicksand",
});

export const metadata: Metadata = {
  title: "Greenly Grocery",
  description: "Fresh produce, pantry staples and everyday essentials delivered to your door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${googleSans.variable} ${quicksand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
