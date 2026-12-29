import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseAiDesignConfig } from "@/lib/ai-layout";
import {
  Armchair,
  GraduationCap,
  FileText,
  ArrowRight,
  MessageCircle,
  Megaphone,
  Star,
  MapPin,
} from "lucide-react";
import HomeOneFrameHub from "@/components/HomeOneFrameHub";
import BranchMapSection from "@/components/BranchMapSection";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    services,
    shifts,
    blogs,
    videos,
    exams,
    branches,
    socialLinks,
    socialShowcase,
    topOffer,
  ] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({
      where: { isPublished: true },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
      take: 3,
    }),
    prisma.studyShift.findMany({ orderBy: { startHour: "asc" } }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.youTubeVideo.findMany({ orderBy: { createdAt: "desc" }, take: 2 }),
    prisma.examAlert.findMany({ orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.branch.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    }),
    prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.socialShowcaseItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.splashOffer.findFirst({
      where: { isActive: true },
      orderBy: { priority: "desc" },
    }),
  ]);

  const aiConfig = parseAiDesignConfig(settings?.aiDesignConfigJson);
  const waNumber = settings?.admissionsWhatsapp || "9779765012316";

  const firstKey = aiConfig.sectionOrder.find((k) =>
    ["SERVICES", "STUDY_MATRIX", "BLOGS", "YOUTUBE", "SOCIAL_SHOWCASE"].includes(k)
  );
  const defaultHubTab =
    firstKey === "STUDY_MATRIX"
      ? "SHIFTS"
      : firstKey === "BLOGS"
      ? "BLOGS"
      : firstKey === "YOUTUBE"
      ? "YOUTUBE_EXAMS"
      : firstKey === "SOCIAL_SHOWCASE"
      ? "SOCIAL"
      : "SERVICES";

  return (
    <div className="space-y-10 sm:space-y-14 pb-16">
      {/* FRAME 1: Classroom Mint & Forest-Green Paint Theme Hero */}
      <section className="relative border-b-4 border-classroom-forest bg-gradient-to-br from-classroom-mint via-white to-classroom-cream py-8 sm:py-10 lg:min-h-[calc(100vh-5.5rem)] lg:flex lg:items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Concise Brand & Primary CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-classroom-forest text-white text-[11px] font-mono uppercase tracking-wider font-semibold shadow-sm">
                  <MapPin className="w-3.5 h-3.5 text-brass-300" />
                  <span>Satdobato, Lalitpur • Behind Sapana Ko Ghar</span>
                </span>
                <a
                  href="https://share.google/ExZLFi6WiaVMDP9tr"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brass-100 border border-brass-400 text-[11px] font-mono text-brass-700 font-bold"
                >
                  <Star className="w-3 h-3 fill-brass-500 text-brass-600" />
                  <span>5.0 (14 Reviews)</span>
                </a>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.3rem] font-bold tracking-tight text-classroom-forestDark leading-[1.1]">
                {settings?.heroHeadline ||
                  "Focused Study Cubicles & Tuition in Satdobato."}
              </h1>

              <p className="text-sm sm:text-base text-classroom-bodyInk leading-relaxed max-w-xl">
                {settings?.heroSubheadline ||
                  "Every Great Journey Begins with Chapter One. Fan & AC study rooms, lockers, reference books, and Class 6–Bachelor + Entrance tuition open daily 7 AM – 10 PM."}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/study-space"
                  className="px-5 py-3 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-colors"
                >
                  <Armchair className="w-4 h-4 text-brass-300" />
                  <span>Explore Study Space &amp; Plans</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/inquiry"
                  className="px-5 py-3 rounded-xl bg-white hover:bg-classroom-birch border-2 border-classroom-forest text-classroom-forest font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-700" />
                  <span>WhatsApp Inquiry (9765012316)</span>
                </Link>
              </div>
            </div>

            {/* Right: White Wall Card Framed with Birch & Classroom Forest Stripe */}
            <div className="lg:col-span-5 rounded-2xl bg-white border-2 border-classroom-mintBorder p-4 sm:p-5 shadow-xl space-y-3">
              {/* Real Campus Photos Montage (Locked 180px height — zero overlap) */}
              <div className="grid grid-cols-12 gap-2">
                <Link
                  href="/study-space"
                  className="col-span-7 relative h-[180px] rounded-xl overflow-hidden border border-classroom-mintBorder group block"
                >
                  <img
                    src="/images/satdobato/study-cubicles.jpg"
                    alt="Chapter One Satdobato individual birch study cubicles"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-classroom-forestDark/90 text-[10px] font-mono text-white">
                    Study Cubicles
                  </span>
                </Link>

                <div className="col-span-5 flex flex-col gap-2">
                  <Link
                    href="/contact"
                    className="relative h-[86px] rounded-xl overflow-hidden border border-classroom-mintBorder group block"
                  >
                    <img
                      src="/images/satdobato/building-exterior.jpg"
                      alt="Chapter One Satdobato building behind Sapana Ko Ghar"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded bg-classroom-forestDark/90 text-[9px] font-mono text-white">
                      Building
                    </span>
                  </Link>

                  <Link
                    href="/contact"
                    className="relative h-[86px] rounded-xl overflow-hidden border border-classroom-mintBorder group block"
                  >
                    <img
                      src="/images/satdobato/entrance-signage.jpg"
                      alt="Chapter One Study Room and Tuition Center entrance"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded bg-classroom-forestDark/90 text-[9px] font-mono text-brass-300">
                      Entrance
                    </span>
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-between border-b border-classroom-mintBorder pb-2.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-classroom-forest font-bold">
                  Satdobato Campus Live
                </span>
                <span className="text-[11px] font-mono text-emerald-700 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  Daily 7 AM – 10 PM
                </span>
              </div>

              <Link
                href="/study-space"
                className="flex items-center justify-between p-2.5 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:bg-classroom-mint transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Armchair className="w-4 h-4 text-classroom-forest shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-classroom-forestDark">
                      Fan &amp; AC Study Rooms
                    </p>
                    <p className="text-[11px] text-classroom-sageInk">
                      Fan Rs. 3,000/mo • AC Rs. 4,500/mo • Lockers &amp; Wi-Fi
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-classroom-forest shrink-0" />
              </Link>

              <Link
                href="/coaching"
                className="flex items-center justify-between p-2.5 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:bg-classroom-mint transition-colors"
              >
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-4 h-4 text-classroom-forest shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-classroom-forestDark">
                      Tuition &amp; Entrance Coaching
                    </p>
                    <p className="text-[11px] text-classroom-sageInk">
                      Class 6–Bachelor • +2 • Loksewa • IOE • Medical • CA
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-classroom-forest shrink-0" />
              </Link>

              <Link
                href="/resources"
                className="flex items-center justify-between p-2.5 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:bg-classroom-mint transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-classroom-forest shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-classroom-forestDark">
                      Reference Books, Notes &amp; Exams
                    </p>
                    <p className="text-[11px] text-classroom-sageInk">
                      On-site library, PDF study notes &amp; exam dates
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-classroom-forest shrink-0" />
              </Link>

              {topOffer && (
                <Link
                  href="/offers"
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-classroom-forest text-white text-xs shadow-sm hover:bg-classroom-forestHover transition-colors"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Megaphone className="w-4 h-4 text-brass-300 shrink-0" />
                    <span className="truncate font-semibold">{topOffer.title}</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase shrink-0 text-brass-300 font-bold">
                    20% Off →
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FRAME 2: One-Frame Interactive Showcase Hub on Painted White Card */}
      <HomeOneFrameHub
        defaultTab={defaultHubTab}
        whatsappNumber={waNumber}
        services={services.map((s) => ({
          id: s.id,
          slug: s.slug,
          title: s.title,
          category: s.category,
          priceLabel: s.priceLabel,
          shortSummary: s.shortSummary,
          coverUrl: s.photos.find((p) => p.isCover)?.url || s.photos[0]?.url || null,
          photoCount: s.photos.length,
          whatsappTemplate: s.whatsappTemplate,
        }))}
        shifts={shifts}
        blogs={blogs.map((b) => ({
          id: b.id,
          slug: b.slug,
          title: b.title,
          category: b.category,
          readingMinutes: b.readingMinutes,
          coverUrl: b.photos.find((p) => p.isCover)?.url || b.photos[0]?.url || null,
          photoCount: b.photos.length,
        }))}
        videos={videos}
        exams={exams}
        socialLinks={socialLinks}
        showcase={socialShowcase}
      />

      {/* FRAME 3: Satdobato Google Map Pin & Quick WhatsApp Inquiry */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <BranchMapSection branches={branches} />

        <div className="p-5 sm:p-7 rounded-2xl bg-white border border-classroom-mintBorder shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-classroom-forestDark">
              Quick Inquiry via WhatsApp
            </h2>
            <span className="text-xs text-classroom-sageInk">
              Direct counselor reply from Satdobato desk (01-5417111 • 9765012316)
            </span>
          </div>
          <WhatsAppInquiryForm sourcePage="/" compact />
        </div>
      </section>
    </div>
  );
}
