import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SplashOfferOverlay from "@/components/SplashOfferOverlay";

export const metadata: Metadata = {
  title: "Chapter One Satdobato | Study Room & Tuition Centre, Lalitpur",
  description:
    "Focused Fan & AC study cubicles, lockers, reference books, and School to Entrance tuition behind Sapana Ko Ghar, Satdobato. Daily 7:00 AM – 10:00 PM.",
  keywords: [
    "chapter one study room satdobato",
    "study room lalitpur",
    "tuition centre satdobato",
    "loksewa ioe medical study room",
    "chapter one lalitpur",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-classroom-cream text-classroom-forestDark selection:bg-classroom-forest/15 selection:text-classroom-forestDark">
        <SplashOfferOverlay />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
