"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  BookOpen,
  Armchair,
  GraduationCap,
  FileText,
  ShieldCheck,
  LogIn,
  Menu,
  X,
  Phone,
  Briefcase,
  Newspaper,
  Megaphone,
  MapPin,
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
    { href: "/coaching", label: "Coaching", icon: GraduationCap },
    { href: "/blogs", label: "Blogs", icon: Newspaper },
    { href: "/resources", label: "Notes & Exams", icon: FileText },
    { href: "/offers", label: "Offers", icon: Megaphone },
    { href: "/contact", label: "Contact", icon: MapPin },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-oxford-800 bg-oxford-950/90 backdrop-blur-md">
        <div className="hidden md:flex items-center justify-between px-6 py-1 text-[11px] border-b border-oxford-800/60 bg-oxford-900/60 text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Putalisadak Campus Open 24/7
            </span>
            <span className="text-oxford-700">|</span>
            <span>Silent Study Desks • Online & Offline Tuition • Free YouTube Notes</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+9779800000001"
              className="flex items-center gap-1 hover:text-brass-400 transition-colors"
            >
              <Phone className="w-3 h-3 text-brass-400" />
              <span>+977 980-0000001</span>
            </a>
            <span className="text-oxford-700">|</span>
            <Link href="/inquiry" className="text-brass-400 hover:underline font-semibold">
              Inquire on WhatsApp →
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-brass-500 to-oxford-800 border border-brass-400/40 flex items-center justify-center shadow-md">
              <BookOpen className="w-4 h-4 text-amber-100" />
            </div>
            <div>
              <span className="font-serif text-base sm:text-lg tracking-tight text-slate-50 font-bold block leading-none">
                CHAPTER ONE
              </span>
              <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase">
                Study Sanctuary & Academy
              </span>
            </div>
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
                      ? "text-slate-50 bg-oxford-800 border border-oxford-700"
                      : "text-slate-300 hover:text-white hover:bg-oxford-900"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${isActive ? "text-brass-400" : "text-slate-400"}`}
                  />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/portal"
                  className="px-3 py-1.5 rounded-lg bg-oxford-800 hover:bg-oxford-700 border border-brass-400/30 text-brass-300 text-xs font-semibold"
                >
                  My Portal
                </Link>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="w-8 h-8 rounded-full bg-oxford-800 border border-brass-400/40 flex items-center justify-center text-xs font-bold text-brass-300"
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
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md bg-brass-500 hover:bg-brass-600 text-oxford-950"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-slate-200 hover:bg-oxford-800 border border-oxford-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-oxford-800 bg-oxford-950 px-4 py-3 space-y-2 max-h-[80vh] overflow-y-auto">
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
                        ? "bg-oxford-800 border-brass-400/40 text-white"
                        : "bg-oxford-900/60 border-oxford-800 text-slate-200"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-brass-400 shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-oxford-800 flex gap-2">
              {currentUser && (
                <Link
                  href="/portal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 text-xs font-bold uppercase rounded-lg bg-oxford-800 border border-brass-400/30 text-brass-300"
                >
                  My Portal
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthOpen(true);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold uppercase rounded-lg bg-brass-500 text-oxford-950"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{currentUser ? "Account" : "Sign In"}</span>
              </button>
            </div>
          </div>
        )}
      </header>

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
