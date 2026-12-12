import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashOfferOverlay from "@/components/SplashOfferOverlay";

export const metadata: Metadata = {
  title: "Chapter One Nepal | 24/7 Self-Study Sanctuary, Coaching & Boys Hostel",
  description:
    "Nepal's unified academic hub featuring silent 24/7 shift-based study desks, DRM-protected Zoom live coaching, managed boys hostel suites, and free YouTube notes.",
  keywords: [
    "study room kathmandu",
    "reading room nepal",
    "chapter one",
    "lok sewa coaching",
    "cee ioe coaching",
    "boys hostel kathmandu",
    "desk booking",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-oxford-950 text-slate-100 selection:bg-brass-500/30 selection:text-brass-200">
        <SplashOfferOverlay />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
