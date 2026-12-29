import Link from "next/link";
import { Phone, MapPin, ShieldCheck, Globe, Share2, Star, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-classroom-forest text-[#D8E7DF]">
      {/* Signature Crisp White & Forest Wall Stripe Band */}
      <div className="classroom-wall-band h-5 w-full opacity-95" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="inline-block">
              <img
                src="/images/satdobato/logo.png"
                alt="Chapter One Study Room Satdobato"
                className="h-11 w-auto rounded-lg border border-brass-400/50 object-contain"
              />
            </Link>
            <p className="text-xs text-white font-serif italic">
              &ldquo;Every Great Journey Begins with Chapter One&rdquo;
            </p>
            <p className="text-xs text-[#C4DDD0] leading-relaxed">
              Quiet Fan &amp; AC individual study cubicles, lockers, reference books, and School to Entrance tuition behind Sapana Ko Ghar, Satdobato.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://www.facebook.com/study.chapterone"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-classroom-forest transition-colors"
                title="Facebook @study.chapterone"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="https://share.google/ExZLFi6WiaVMDP9tr"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-brass-300 hover:bg-brass-400 hover:text-classroom-forestDark transition-colors"
                title="Google Reviews (5.0★)"
              >
                <Star className="w-4 h-4" />
              </a>
              <a
                href="https://chapteronestudyroom.blogspot.com/"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-emerald-200 hover:bg-white hover:text-classroom-forest transition-colors"
                title="Official Blog"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="tel:+9779765012316"
                className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-brass-300 hover:bg-brass-400 hover:text-classroom-forestDark transition-colors"
                title="Call 9765012316"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-xs font-bold text-white mb-3 tracking-wide uppercase">
              Programs
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/services" className="hover:text-brass-300">
                  Services &amp; Facilities
                </Link>
              </li>
              <li>
                <Link href="/study-space" className="hover:text-brass-300">
                  Study Room (Fan &amp; AC)
                </Link>
              </li>
              <li>
                <Link href="/coaching" className="hover:text-brass-300">
                  Tuition &amp; Protected Vault
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-brass-300">
                  20% Festive Offer &amp; Notices
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-xs font-bold text-white mb-3 tracking-wide uppercase">
              Resources &amp; Info
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/blogs" className="hover:text-brass-300">
                  Study Blogs &amp; Tips
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-brass-300">
                  Notes &amp; Exam Alerts
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brass-300">
                  About &amp; Reviews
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
            <h4 className="font-serif text-xs font-bold text-white mb-3 tracking-wide uppercase">
              Satdobato Campus
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-brass-300 shrink-0 mt-0.5" />
                <span>Satdobato, Lalitpur (Behind Sapana Ko Ghar)</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-brass-300 shrink-0" />
                <span className="font-mono">01-5417111 • 9765012316</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-brass-300 shrink-0" />
                <span>Daily: 7:00 AM – 10:00 PM</span>
              </li>
              <li className="pt-1">
                <Link
                  href="/inquiry"
                  className="inline-flex items-center gap-1.5 text-brass-300 hover:underline font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>WhatsApp Inquiry Desk →</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#C4DDD0] gap-3">
          <p>© {new Date().getFullYear()} Chapter One Study Room, Satdobato. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/legal/privacy-policy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/legal/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white">
              Satdobato Map
            </Link>
            <Link href="/inquiry" className="text-brass-300 hover:underline font-medium">
              WhatsApp Inquiry
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
