import Link from "next/link";
import { BookOpen, Phone, Mail, MapPin, Youtube, Send, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-oxford-800 bg-oxford-950 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brass-500 to-oxford-800 border border-brass-400/40 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-amber-100" />
              </div>
              <span className="font-serif text-lg tracking-tight text-slate-100 font-bold">
                CHAPTER ONE
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed">
              Silent 24/7 reading sanctuary, protected online/offline coaching, and curated YouTube exam resources in Kathmandu.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-rose-400 hover:text-white hover:bg-rose-600 transition-colors"
                title="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="https://t.me"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-sky-400 hover:text-white hover:bg-sky-600 transition-colors"
                title="Telegram"
              >
                <Send className="w-4 h-4" />
              </a>
              <a
                href="tel:+9779800000001"
                className="w-8 h-8 rounded-lg bg-oxford-900 border border-oxford-800 flex items-center justify-center text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors"
                title="Call Admissions"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-xs font-semibold text-slate-100 mb-3 tracking-wide uppercase">
              Programs
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/services" className="hover:text-brass-300">
                  Services & Facilities
                </Link>
              </li>
              <li>
                <Link href="/study-space" className="hover:text-brass-300">
                  Study Seat Map & Shifts
                </Link>
              </li>
              <li>
                <Link href="/coaching" className="hover:text-brass-300">
                  Coaching & Video Vault
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-brass-300">
                  Offers & Notices
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xs font-semibold text-slate-100 mb-3 tracking-wide uppercase">
              Resources & Info
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/blogs" className="hover:text-brass-300">
                  Blogs & Articles
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-brass-300">
                  Notes & Exam Alerts
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brass-300">
                  About & Faculty
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-brass-300">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-brass-300">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xs font-semibold text-slate-100 mb-3 tracking-wide uppercase">
              Campus & Support
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-brass-400 shrink-0 mt-0.5" />
                <span>Putalisadak Chowk, Kathmandu, Nepal</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-brass-400 shrink-0" />
                <span>+977 01-4438291</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brass-400 shrink-0" />
                <span>admissions@chapterone.edu.np</span>
              </li>
              <li className="pt-1">
                <Link
                  href="/inquiry"
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>WhatsApp Inquiry Desk →</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-oxford-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} Chapter One Nepal. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/legal/privacy-policy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/legal/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white">
              Campus Map
            </Link>
            <Link href="/admin" className="text-brass-400 hover:underline font-mono">
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
