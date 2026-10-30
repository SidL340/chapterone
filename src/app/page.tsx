import Link from "next/link";
import { 
  Armchair, 
  GraduationCap, 
  Building2, 
  BookOpen, 
  ShieldCheck, 
  Clock, 
  Wifi, 
  Coffee, 
  Zap, 
  Video, 
  FileText, 
  ArrowRight, 
  Sparkles,
  Radio,
  Users
} from "lucide-react";
import SeatMatrix from "@/components/SeatMatrix";
import YouTubeFeed from "@/components/YouTubeFeed";
import ExamTimeline from "@/components/ExamTimeline";

export default function HomePage() {
  return (
    <div className="space-y-20 pb-20">
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden pt-12 lg:pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-oxford-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-oxford-900 via-oxford-950 to-oxford-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-oxford-900 border border-brass-400/30 shadow-lg shadow-brass-500/5">
              <span className="w-2 h-2 rounded-full bg-brass-400 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-widest text-brass-300 font-semibold">
                Chapter One Unified Academic Sanctuary
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-50 leading-[1.1]">
              A Sanctuary for Relentless Focus & Scholarly Triumph.
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto font-sans">
              The complete ecosystem for serious aspirants: 24/7 soundproof self-study desks,
              DRM-secured live coaching masterclasses, and executive boys hostel suites.
            </p>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                href="/study-space"
                className="px-6 py-3.5 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-widest shadow-xl shadow-brass-500/20 flex items-center gap-2 transition-all hover:scale-105"
              >
                <Armchair className="w-4 h-4" />
                <span>Reserve A Study Desk</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <Link
                href="/coaching"
                className="px-6 py-3.5 rounded-xl bg-oxford-800 hover:bg-oxford-700 text-slate-100 font-semibold text-xs uppercase tracking-widest border border-oxford-700 shadow-md flex items-center gap-2 transition-all"
              >
                <GraduationCap className="w-4 h-4 text-brass-400" />
                <span>Join Live Batches</span>
              </Link>

              <Link
                href="/hostel"
                className="px-6 py-3.5 rounded-xl bg-oxford-900 hover:bg-oxford-800 text-slate-300 font-semibold text-xs uppercase tracking-widest border border-oxford-800 flex items-center gap-2 transition-all"
              >
                <Building2 className="w-4 h-4 text-sky-400" />
                <span>Boys Hostel Beds</span>
              </Link>
            </div>
          </div>

          {/* Quick Pillar Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="p-6 rounded-2xl bg-oxford-900/60 border border-oxford-800/80 shadow-lg space-y-3">
              <div className="w-12 h-12 rounded-xl bg-oxford-800 border border-brass-400/20 flex items-center justify-center text-brass-400">
                <Armchair className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-100">
                Self-Study Space & Shifts
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                48 dedicated ergonomic desks, 4 shift slots (Morning, Evening, Night, 24/7), keypad lockers, and biometric access.
              </p>
              <Link href="/study-space" className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1 pt-1">
                <span>View Live Floor Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-oxford-900/60 border border-oxford-800/80 shadow-lg space-y-3">
              <div className="w-12 h-12 rounded-xl bg-oxford-800 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-100">
                Tuition & Zoom Live Masterclasses
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                In-browser Zoom classes, dynamic forensic watermarking against screen recordings, and encrypted offline-save vaults.
              </p>
              <Link href="/coaching" className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1 pt-1">
                <span>Explore Batches & Faculty</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6 rounded-2xl bg-oxford-900/60 border border-oxford-800/80 shadow-lg space-y-3">
              <div className="w-12 h-12 rounded-xl bg-oxford-800 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-100">
                Managed Boys Hostel Living
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Single, double, and triple-sharing AC suites. Pure RO water, 3 hot daily meals, laundry, and parent curfew SMS sync.
              </p>
              <Link href="/hostel" className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1 pt-1">
                <span>View Bed Availability</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Desk Matrix Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
              Instant Seat Allocation
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Select Your Exact Desk & Shift
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Click on any available desk below to reserve your dedicated workspace with high-speed fiber Wi-Fi and power socket.
          </p>
        </div>

        <SeatMatrix />
      </section>

      {/* Section 3: YouTube Official Broadcasts & Notes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <YouTubeFeed />
      </section>

      {/* Section 4: Live Competitive Exam Timeline */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Aspirant Command Center
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100">
            Upcoming Exam Radar & Alerts
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Subscribe for instant WhatsApp notifications when application portals and admit cards are released.
          </p>
        </div>

        <ExamTimeline />
      </section>
    </div>
  );
}
