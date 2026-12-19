import type { Metadata } from "next";
import { Newsreader, Public_Sans } from "next/font/google";
import "./globals.css";
import "./components.css";

// Body: Public Sans, a plain, very legible face first made for government services.
// It suits a site people must trust with their documents.
const sans = Public_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

// Headings: Newsreader, an editorial serif built for reading, so pages read like a
// printed community bulletin rather than a startup template.
const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
  preload: true,
});

export const metadata: Metadata = {
  title: "Liftaura Initiative",
  description: "Liftaura Initiative is a community-driven platform focused on creating opportunities and supporting dreams through collective impact.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${display.variable} h-full antialiased scroll-smooth`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
