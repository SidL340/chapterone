import HostelRoomMatrix from "@/components/HostelRoomMatrix";
import { 
  Building2, 
  UtensilsCrossed, 
  ShieldCheck, 
  Wind, 
  Wifi, 
  Sparkles, 
  Phone 
} from "lucide-react";

export const metadata = {
  title: "Boys Hostel Accommodation | Chapter One",
  description:
    "Executive boys hostel residences with AC rooms, nutritious 3-meal mess, laundry, and direct access to 24/7 study rooms.",
};

export default function HostelPage() {
  const facilities = [
    {
      icon: UtensilsCrossed,
      title: "Hygienic 3-Meal Daily Mess",
      desc: "Fresh, hot North & South Indian meals with weekly Sunday feasts and automated leave rebate credits.",
    },
    {
      icon: Wind,
      title: "Split AC & Thermal Insulation",
      desc: "Energy-efficient split air conditioners and silent ceiling fans in all premium suites.",
    },
    {
      icon: ShieldCheck,
      title: "Biometric Curfew & Warden On-Site",
      desc: "24/7 resident warden, CCTV surveillance in common areas, and optional parent SMS curfew alerts.",
    },
    {
      icon: Wifi,
      title: "Dedicated Gigabit Wi-Fi Access",
      desc: "Individual Wi-Fi access points on every floor for lag-free research and online lecture watching.",
    },
    {
      icon: Sparkles,
      title: "Daily Housekeeping & Laundry",
      desc: "Daily floor and washroom sanitation, plus bi-weekly automated machine laundry service.",
    },
    {
      icon: Phone,
      title: "Warden Helpdesk & Grievance SLA",
      desc: "Dedicated resident warden to resolve plumbing, electrical, or roommate disputes within 4 hours.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/60 border border-sky-500/30 text-xs font-mono text-sky-300">
          <Building2 className="w-3.5 h-3.5" />
          <span>Executive Boys Residences • 3 Floors • All-Inclusive Rent</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Chapter One Boys Hostel & Residences
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Premium, disciplined living designed exclusively for serious scholars.
          Includes high-nutrition food, high-speed connectivity, and zero-commute access to our 24/7 study sanctuary.
        </p>
      </div>

      {/* Interactive Hostel Room & Bed Matrix Component */}
      <section className="space-y-6">
        <HostelRoomMatrix />
      </section>

      {/* Facilities Grid */}
      <section className="pt-12 border-t border-oxford-800 space-y-8">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Comfort & Security
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Hostel Living Standards
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-oxford-900/60 border border-oxford-800 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-oxford-800 border border-brass-400/20 flex items-center justify-center text-brass-400">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-serif text-base font-bold text-slate-100">{item.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
