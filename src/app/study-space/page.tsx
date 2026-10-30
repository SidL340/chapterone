import SeatMatrix from "@/components/SeatMatrix";
import { 
  Armchair, 
  ShieldCheck, 
  Wifi, 
  Coffee, 
  Zap, 
  VolumeX, 
  Lock, 
  Clock 
} from "lucide-react";

export const metadata = {
  title: "Self-Study Space & Shifts | Chapter One",
  description:
    "Interactive desk booking for Chapter One reading room. Reserve morning, evening, night or 24/7 dedicated desks.",
};

export default function StudySpacePage() {
  const amenities = [
    {
      icon: VolumeX,
      title: "Soundproof Acoustic Isolation",
      desc: "Specially calibrated sound-dampening acoustic wall panels and carpeted floors ensure 0 dB distraction.",
    },
    {
      icon: Armchair,
      title: "Ergonomic High-Back Chairs",
      desc: "Mesh lumbar posture support chairs engineered for 8+ hours of fatigue-free concentration.",
    },
    {
      icon: Zap,
      title: "Individual Power & Warm Lamps",
      desc: "Each desk is outfitted with individual spike-guarded 230V universal sockets and 4000K anti-glare lamps.",
    },
    {
      icon: Wifi,
      title: "Dual-ISP Gigabit Fiber Wi-Fi",
      desc: "Unthrottled high-speed connection with failover backup to ensure uninterrupted test-taking.",
    },
    {
      icon: Lock,
      title: "Personal Keypad Lockers",
      desc: "Spacious individual lockers to securely store textbooks, tablets, and study folders overnight.",
    },
    {
      icon: Coffee,
      title: "Refreshment Pantry Lounge",
      desc: "Complimentary green tea, roasted coffee, hot water, and microwave facilities available 24/7.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <Armchair className="w-3.5 h-3.5" />
          <span>Sanctuary Floor 1 & 2 • 48 Dedicated Desks</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Silent Reading Sanctuary & Desk Matrix
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Choose between Morning, Evening, Night, or 24/7 Full-Day permanent reserved seating.
          Your desk comes with automated RFID biometric turnstile access.
        </p>
      </div>

      {/* Interactive Seat Matrix Component */}
      <section className="space-y-6">
        <SeatMatrix />
      </section>

      {/* Sanctuary Amenities Grid */}
      <section className="pt-12 border-t border-oxford-800 space-y-8">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Uncompromising Standards
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Why Top Rankers Choose Chapter One
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {amenities.map((item, idx) => {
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
