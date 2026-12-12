import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseAiDesignConfig } from "@/lib/ai-layout";
import {
  Armchair,
  GraduationCap,
  FileText,
  ArrowRight,
  MessageCircle,
  Sparkles,
  Megaphone,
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
    seatsCount,
    activeBookingsCount,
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
    prisma.studySeat.count({ where: { status: "ACTIVE" } }),
    prisma.seatBooking.count({ where: { status: "ACTIVE" } }),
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
  const waNumber = settings?.admissionsWhatsapp || "9779800000001";
  const openMorningSeats = Math.max(0, seatsCount - activeBookingsCount);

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
      {/* FRAME 1: Single-Viewport Editorial Sanctuary Overview */}
      <section className="border-b border-oxford-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-oxford-900 via-oxford-950 to-oxford-950 py-8 sm:py-12 lg:min-h-[calc(100vh-5.5rem)] lg:flex lg:items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Concise Brand & Primary CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30">
                <Sparkles className="w-3.5 h-3.5 text-brass-400" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-brass-300 font-semibold">
                  {settings?.tagline || "Self-Study Sanctuary • Hybrid Coaching"}
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-slate-50 leading-[1.1]">
                {settings?.heroHeadline ||
                  "Silent Desks & Focused Coaching in One Sanctuary."}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                {settings?.heroSubheadline ||
                  "Assigned 24/7 study seats, online & offline tuition with protected video playback, plus free YouTube notes."}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/study-space"
                  className="px-5 py-3 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
                >
                  <Armchair className="w-4 h-4" />
                  <span>Book Study Desk</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/inquiry"
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Inquiry</span>
                </Link>
              </div>
            </div>

            {/* Right: One-Frame Sanctuary Snapshot Card */}
            <div className="lg:col-span-5 rounded-2xl bg-oxford-900/90 border border-oxford-800 p-5 sm:p-6 shadow-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-oxford-800 pb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-brass-400 font-bold">
                  Putalisadak Campus Live
                </span>
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {openMorningSeats} Desks Free
                </span>
              </div>

              <Link
                href="/study-space"
                className="flex items-center justify-between p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Armchair className="w-5 h-5 text-brass-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-100">Self-Study Sanctuary</p>
                    <p className="text-[11px] text-slate-400">4 Shifts • From Rs. 1,800/mo</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </Link>

              <Link
                href="/coaching"
                className="flex items-center justify-between p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-rose-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-100">Tuition & Protected Videos</p>
                    <p className="text-[11px] text-slate-400">Watermarked • Offline Watch Later</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </Link>

              <Link
                href="/resources"
                className="flex items-center justify-between p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-sky-400 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-100">YouTube, Notes & Exams</p>
                    <p className="text-[11px] text-slate-400">Lok Sewa • CEE • IOE Free PDFs</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </Link>

              {topOffer && (
                <Link
                  href="/offers"
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-brass-500/15 border border-brass-400/30 text-xs text-brass-200"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Megaphone className="w-4 h-4 text-brass-400 shrink-0" />
                    <span className="truncate font-semibold">{topOffer.title}</span>
                  </span>
                  <span className="text-[10px] font-mono uppercase shrink-0 text-brass-400">
                    Offer →
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FRAME 2: One-Frame Interactive Showcase Hub (No Bloated Scroll Dumps) */}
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

      {/* FRAME 3: Campus Location (Google Map) & Compact WhatsApp Inquiry */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <BranchMapSection branches={branches} />

        <div className="p-5 sm:p-7 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-100">
              Quick Inquiry via WhatsApp
            </h2>
            <span className="text-xs text-slate-400">
              Instant reply from our Putalisadak desk
            </span>
          </div>
          <WhatsAppInquiryForm sourcePage="/" compact />
        </div>
      </section>
    </div>
  );
}
