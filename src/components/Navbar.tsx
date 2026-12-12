"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { 
  BookOpen, 
  Armchair, 
  GraduationCap, 
  Building2, 
  FileText, 
  ShieldCheck, 
  LogIn, 
  Menu, 
  X,
  Phone,
  Radio,
  Briefcase,
  Newspaper,
  Megaphone,
  MapPin
} from "lucide-react";
import AuthModal, { AuthenticatedUser } from "./AuthModal";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.user) {
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const navLinks = [
    { href: "/services", label: "Services", icon: Briefcase },
    { href: "/study-space", label: "Study Space", icon: Armchair },
    { href: "/coaching", label: "Coaching", icon: GraduationCap, badge: "Live", isLive: true },
    { href: "/hostel", label: "Hostel", icon: Building2 },
    { href: "/blogs", label: "Blogs", icon: Newspaper },
    { href: "/resources", label: "Notes", icon: FileText },
    { href: "/offers", label: "Offers", icon: Megaphone },
    { href: "/contact", label: "Contact", icon: MapPin },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-oxford-800 bg-oxford-950/85 backdrop-blur-md">
        {/* Top Announcement Bar */}
        <div className="hidden md:flex items-center justify-between px-6 py-1.5 text-xs border-b border-oxford-800/60 bg-oxford-900/60 text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Chapter One Flagship Campus Open 24/7
            </span>
            <span className="text-oxford-700">|</span>
            <span>Silent Study Desks • AC Hostel Suites • Dedicated High-Speed Fiber</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="tel:+9779800000001" className="flex items-center gap-1 hover:text-brass-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-brass-400" />
              <span>Admissions: +977 980-0000001</span>
            </a>
            <span className="text-oxford-700">|</span>
            <Link href="/inquiry" className="text-brass-400 hover:underline font-semibold">
              Inquire on WhatsApp →
            </Link>
          </div>
        </div>

        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brass-500 to-oxford-800 border border-brass-400/40 flex items-center justify-center shadow-lg shadow-brass-500/10 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl tracking-tight text-slate-50 font-bold group-hover:text-brass-200 transition-colors">
                  CHAPTER ONE
                </span>
                <span className="text-[10px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded bg-oxford-800 border border-oxford-700 text-brass-400">
                  EST. 2024
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                Sanctuary • Academy • Living
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium transition-all ${
                    isActive
                      ? "text-slate-50 bg-oxford-800 border border-oxford-700/80 shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-oxford-900"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-brass-400" : "text-slate-400"}`} />
                  <span>{link.label}</span>
                  {link.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                        link.isLive
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1"
                          : "bg-brass-500/15 text-brass-300 border border-brass-400/20"
                      }`}
                    >
                      {link.isLive && <Radio className="w-2.5 h-2.5 animate-pulse" />}
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User Auth / Quick Action */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/portal"
                  className="px-3 py-1.5 rounded-lg bg-oxford-800 hover:bg-oxford-700 border border-brass-400/30 text-brass-300 text-xs font-semibold"
                >
                  My Portal
                </Link>
                <button
                  onClick={() => setAuthOpen(true)}
                  className="w-9 h-9 rounded-full bg-gradient-to-tr from-oxford-700 to-oxford-800 border border-brass-400/30 flex items-center justify-center text-xs font-bold text-brass-300 hover:ring-2 hover:ring-brass-400/40 transition-all"
                  title={`${currentUser.name} (${currentUser.role})`}
                >
                  {currentUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-md bg-brass-500 hover:bg-brass-600 text-oxford-950 shadow-md shadow-brass-500/20 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-md text-slate-300 hover:text-white hover:bg-oxford-800"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-oxford-800 bg-oxford-950 px-4 py-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-oxford-900 border border-transparent hover:border-oxford-800"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-brass-400" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-brass-500/20 text-brass-300 border border-brass-500/30">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-oxford-800 space-y-2">
              {currentUser && (
                <Link
                  href="/portal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg bg-oxford-800 border border-brass-400/30 text-brass-300"
                >
                  Open My Student Portal
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 text-xs font-semibold uppercase tracking-wider rounded-lg bg-brass-500 text-oxford-950"
              >
                <LogIn className="w-4 h-4" />
                <span>{currentUser ? "Session / Switch Account" : "Student Login"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Auth Modal Trigger */}
      <AuthModal 
        isOpen={authOpen} 
        onClose={() => setAuthOpen(false)} 
        currentUser={currentUser}
        onAuthChange={(user) => {
          setCurrentUser(user);
          router.refresh();
        }}
      />
    </>
  );
}
