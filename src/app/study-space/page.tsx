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
  Wind,
  ShieldCheck,
  Car,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Self-Study Space & Packages | Chapter One Satdobato",
  description:
    "Explore Chapter One Satdobato Fan Room (Rs. 3,000) & AC Room (Rs. 4,500) individual study cubicles, lockers, Wi-Fi & building photos. Daily 7 AM – 10 PM.",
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

  const waNumber = settings?.admissionsWhatsapp || "9779765012316";

  const amenities = [
    {
      icon: VolumeX,
      title: "Quiet & Focus-Friendly Environment",
      desc: "Peaceful, distraction-free study cubicles built for long exam sprints behind Sapana Ko Ghar, Satdobato.",
    },
    {
      icon: Armchair,
      title: "Comfortable Seating & Birch Cubicles",
      desc: "Individual curved maple study partitions with padded brown chairs and privacy panels.",
    },
    {
      icon: Wind,
      title: "AC & Fan Study Zones",
      desc: "Choose regular Fan Zone (Rs. 3,000/mo) or climate-controlled AC Zone (Rs. 4,500/mo) halls.",
    },
    {
      icon: Zap,
      title: "Bright Lighting & Charging Sockets",
      desc: "Recessed ceiling lighting paired with warm under-shelf LED lamps and individual charging points.",
    },
    {
      icon: ShieldCheck,
      title: "CCTV Security & Clean Washroom",
      desc: "24/7 monitored CCTV corridor access with spacious halls and hygienic washroom facilities.",
    },
    {
      icon: Wifi,
      title: "High-Speed Wi-Fi & Reference Library",
      desc: "Reliable study Wi-Fi plus wall bookshelves stocked with reference books for quick lookup.",
    },
    {
      icon: Lock,
      title: "Personal Keypad & Metal Lockers",
      desc: "Dedicated individual lockers to keep books and study material safe between daily sessions.",
    },
    {
      icon: Coffee,
      title: "Kitchen Facility & Parking Space",
      desc: "On-site kitchen/pantry area plus bike and visitor parking less than 50m from main road.",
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
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-classroom-forest text-white text-xs font-mono">
          <Car className="w-3.5 h-3.5 text-brass-300" />
          <span>Behind Sapana Ko Ghar, Satdobato • Daily 7:00 AM – 10:00 PM</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-classroom-forestDark">
          Silent Reading Sanctuary &amp; Study Packages
        </h1>
        <p className="text-sm sm:text-base text-classroom-bodyInk leading-relaxed">
          Explore Chapter One Satdobato&apos;s Fan Room and AC Room study cubicles, individual lockers, and flexible daily timings. No online booking required — inquire on WhatsApp or visit our Satdobato desk to get your assigned seat.
        </p>
      </div>

      {/* Packages Showcase, Real Building/Interior Photos & Services */}
      <SeatMatrix
        whatsappNumber={waNumber}
        studyServices={mappedServices}
        initialShifts={mappedShifts}
      />

      {/* Sanctuary Amenities Grid (Matches Official 3-Panel Brochure) */}
      <section className="pt-10 border-t-2 border-classroom-mintBorder space-y-8">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-700">
            Official Campus Amenities
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-classroom-forestDark mt-1">
            Why Scholars Choose Chapter One Satdobato
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {amenities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-classroom-mintBorder shadow-sm space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-classroom-mint border border-classroom-mintBorder flex items-center justify-center text-classroom-forest">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-serif text-sm font-bold text-classroom-forestDark">{item.title}</h4>
                <p className="text-xs text-classroom-sageInk leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
