import Link from "next/link";
import { BookOpen, Phone, Mail, MapPin, Youtube, Send, ShieldCheck, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-oxford-800 bg-oxford-950 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brass-500 to-oxford-800 border border-brass-400/40 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-amber-100" />
              </div>
              <div>
                <span className="font-serif text-xl tracking-tight text-slate-100 font-bold">
                  CHAPTER ONE
                </span>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                  Academic Sanctuary & Living
                </p>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              A comprehensive student ecosystem combining soundproof 24/7 self-study rooms,
              expert live coaching with anti-piracy DRM protection, and fully managed boys hostel residences.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-rose-400 hover:text-white hover:bg-rose-600 transition-colors"
                title="Chapter One Official YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="https://telegram.org"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-sky-400 hover:text-white hover:bg-sky-600 transition-colors"
                title="Telegram Exam Channel"
              >
                <Send className="w-4 h-4" />
              </a>
              <a
                href="tel:+919876543210"
                className="w-9 h-9 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors"
                title="WhatsApp Admissions Support"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 1: Self Study Sanctuary */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-slate-100 mb-4 tracking-wide uppercase">
              Study Space
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/study-space" className="hover:text-brass-300 transition-colors">
                  Interactive Floor Seat Map
                </Link>
              </li>
              <li>
                <Link href="/study-space" className="hover:text-brass-300 transition-colors">
                  Morning & Evening Shifts
                </Link>
              </li>
              <li>
                <Link href="/study-space" className="hover:text-brass-300 transition-colors">
                  24/7 Reserved Dedicated Desks
                </Link>
              </li>
              <li>
                <Link href="/study-space" className="hover:text-brass-300 transition-colors">
                  Ergonomic Chairs & Power Lockers
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Dual Monitor Desks (Sold Out)</span>
              </li>
            </ul>
          </div>

          {/* Column 2: Coaching & Hostels */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-slate-100 mb-4 tracking-wide uppercase">
              Coaching & Living
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/coaching" className="hover:text-brass-300 transition-colors">
                  Live Zoom Masterclasses
                </Link>
              </li>
              <li>
                <Link href="/coaching" className="hover:text-brass-300 transition-colors">
                  DRM Watermarked Video Vault
                </Link>
              </li>
              <li>
                <Link href="/hostel" className="hover:text-brass-300 transition-colors">
                  Boys Hostel Bed Matrix
                </Link>
              </li>
              <li>
                <Link href="/hostel" className="hover:text-brass-300 transition-colors">
                  Mess Menu & Meal QR Passes
                </Link>
              </li>
              <li>
                <Link href="/hostel" className="hover:text-brass-300 transition-colors">
                  Biometric Curfew & Gate Pass
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Campus */}
          <div>
            <h4 className="font-serif text-sm font-semibold text-slate-100 mb-4 tracking-wide uppercase">
              Flagship Campus
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brass-400 shrink-0 mt-0.5" />
                <span>Sector 14, Educational Corridor, Near University Metro Gate #2</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brass-400 shrink-0" />
                <span>+91 98765 43210 / 011-2394812</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brass-400 shrink-0" />
                <span>desk@chapterone.academy</span>
              </li>
              <li className="pt-2">
                <div className="p-2 rounded bg-oxford-900 border border-oxford-800 text-[11px] text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Licensed & Fire-Safety Compliant</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-oxford-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} Chapter One Educational Systems. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-slate-400">Strict Anti-Piracy Watermarking Applied to All Lectures</span>
            <Link href="/admin" className="text-brass-400 hover:underline font-mono">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
