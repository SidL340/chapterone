"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Armchair,
  GraduationCap,
  FileText,
  Menu,
  X,
  Phone,
  Briefcase,
  Newspaper,
  Megaphone,
  MapPin,
  MessageCircle,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/services", label: "Services", icon: Briefcase },
    { href: "/study-space", label: "Study Space", icon: Armchair },
    { href: "/coaching", label: "Coaching", icon: GraduationCap },
    { href: "/blogs", label: "Blogs", icon: Newspaper },
    { href: "/resources", label: "Notes & Exams", icon: FileText },
    { href: "/offers", label: "Offers", icon: Megaphone },
    { href: "/contact", label: "Contact", icon: MapPin },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-classroom-forest bg-white/95 backdrop-blur-md shadow-sm">
      {/* Top Classroom Forest-Green Paint Band */}
      <div className="hidden md:flex items-center justify-between px-6 py-1.5 text-[11px] bg-classroom-forest text-[#D9EAE0]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-white font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
            Satdobato, Lalitpur • Daily 7:00 AM – 10:00 PM
          </span>
          <span className="text-white/30">|</span>
          <span>Fan &amp; AC Study Cubicles • School to Entrance Tuition • 5.0★ Rated</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="tel:+9779765012316"
            className="flex items-center gap-1 text-white hover:text-brass-300 transition-colors"
          >
            <Phone className="w-3 h-3 text-brass-300" />
            <span>01-5417111 • 9765012316</span>
          </a>
          <span className="text-white/30">|</span>
          <Link href="/inquiry" className="text-brass-300 hover:underline font-semibold">
            Inquire on WhatsApp →
          </Link>
        </div>
      </div>

      {/* Crisp White Painted Main Navbar Stripe */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src="/images/satdobato/logo.png"
            alt="Chapter One Study Room Satdobato"
            className="h-10 w-auto rounded-lg border border-classroom-forest/25 shadow-sm object-contain"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? "text-classroom-forest font-bold bg-classroom-mint border border-classroom-mintBorder"
                    : "text-classroom-bodyInk hover:text-classroom-forestDark hover:bg-classroom-mint/60"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? "text-classroom-forest" : "text-classroom-sageInk"
                  }`}
                />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/inquiry"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md bg-classroom-forest hover:bg-classroom-forestHover text-white shadow-sm transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-brass-300" />
            <span>Inquire Now</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-md text-classroom-forestDark hover:bg-classroom-mint border border-classroom-mintBorder"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-classroom-mintBorder bg-white px-4 py-3 space-y-2 max-h-[80vh] overflow-y-auto shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-medium border ${
                    isActive
                      ? "bg-classroom-mint border-classroom-forest/40 text-classroom-forestDark font-bold"
                      : "bg-classroom-cream border-classroom-mintBorder text-classroom-bodyInk"
                  }`}
                >
                  <Icon className="w-4 h-4 text-classroom-forest shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-2 border-t border-classroom-mintBorder flex gap-2">
            <a
              href="tel:+9779765012316"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold uppercase rounded-lg bg-classroom-mint border border-classroom-mintBorder text-classroom-forest"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Desk</span>
            </a>
            <Link
              href="/inquiry"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold uppercase rounded-lg bg-classroom-forest text-white"
            >
              <MessageCircle className="w-3.5 h-3.5 text-brass-300" />
              <span>WhatsApp</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
