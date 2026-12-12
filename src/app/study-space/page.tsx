import SeatMatrix from "@/components/SeatMatrix";
import { prisma } from "@/lib/prisma";
import { ShiftType } from "@/lib/types";
import {
  Armchair,
  Wifi,
  Coffee,
  Zap,
  VolumeX,
  Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Self-Study Space & Shifts | Chapter One",
  description:
    "Explore Chapter One reading room shifts, sanctuary facilities, dedicated power & Wi-Fi plans, and admissions info in Kathmandu.",
};

export default async function StudySpacePage() {
  const [shifts, studyServices, settings] = await Promise.all([
    prisma.studyShift.findMany({ orderBy: { startHour: "asc" } }),
    prisma.service.findMany({
      where: {
        isPublished: true,
        category: { in: ["STUDY_SPACE", "LOCKER"] },
      },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const waNumber = settings?.admissionsWhatsapp || "9779800000001";

  const amenities = [
    {
      icon: VolumeX,
      title: "Soundproof Acoustic Isolation",
      desc: "Specially calibrated sound-dampening acoustic wall panels and carpeted floors ensure zero distraction.",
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
      desc: "Unthrottled high-speed connection with failover backup to ensure uninterrupted online classes and tests.",
    },
    {
      icon: Lock,
      title: "Personal Keypad Lockers",
      desc: "Spacious individual lockers to securely store textbooks, tablets, and study folders overnight.",
    },
    {
      icon: Coffee,
      title: "Refreshment Pantry Lounge",
      desc: "Green tea, roasted coffee, hot water, and microwave facilities available 24/7.",
    },
  ];

  const mappedServices = studyServices.map((svc) => {
    let features: string[] = [];
    try {
      features = JSON.parse(svc.featuresJson || "[]");
    } catch {}
    const cover = svc.photos.find((p) => p.isCover) || svc.photos[0] || null;
    return {
      id: svc.id,
      slug: svc.slug,
      title: svc.title,
      category: svc.category,
      priceLabel: svc.priceLabel,
      billingCycle: svc.billingCycle,
      shortSummary: svc.shortSummary,
      coverUrl: cover?.url || null,
      photoCount: svc.photos.length,
      whatsappTemplate: svc.whatsappTemplate,
      features,
    };
  });

  const mappedShifts = shifts.map((s) => ({
    id: s.id,
    code: s.code as ShiftType,
    name: s.name,
    timeRange: s.timeRange,
    monthlyPrice: s.monthlyPrice,
    badgeText: s.badgeText,
    description: s.description,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-14">
      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <Armchair className="w-3.5 h-3.5" />
          <span>Sanctuary Floor 1 & 2 • Putalisadak, Kathmandu</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-100">
          Silent Reading Sanctuary & Study Plans
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Explore Morning, Evening, Night, and 24/7 Full-Day reading hall plans. No online booking required — inquire on WhatsApp and Chapter One assigns your personal study desk at campus.
        </p>
      </div>

      {/* Shift Showcase & Study Space Services */}
      <SeatMatrix
        whatsappNumber={waNumber}
        studyServices={mappedServices}
        initialShifts={mappedShifts}
      />

      {/* Sanctuary Amenities Grid */}
      <section className="pt-10 border-t border-oxford-800 space-y-8">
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
