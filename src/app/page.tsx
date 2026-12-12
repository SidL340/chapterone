import Link from "next/link";
import React from "react";
import { prisma } from "@/lib/prisma";
import {
  parseAiDesignConfig,
  resolveGridCardClasses,
  SectionKey,
  THEME_PRESETS,
} from "@/lib/ai-layout";
import { buildWhatsAppUrl } from "@/lib/utils";
import {
  Armchair,
  GraduationCap,
  Building2,
  ArrowRight,
  MessageCircle,
  Images,
  Star,
  Clock,
  Sparkles,
} from "lucide-react";
import SeatMatrix from "@/components/SeatMatrix";
import YouTubeFeed from "@/components/YouTubeFeed";
import ExamTimeline from "@/components/ExamTimeline";
import SocialShowcaseSection from "@/components/SocialShowcaseSection";
import BranchMapSection from "@/components/BranchMapSection";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    services,
    blogs,
    testimonials,
    branches,
    socialLinks,
    socialShowcase,
  ] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({
      where: { isPublished: true },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
      take: 6,
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: {
        photos: { orderBy: { sortOrder: "asc" } },
        author: { select: { name: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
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
  ]);

  const aiConfig = parseAiDesignConfig(settings?.aiDesignConfigJson);
  const presetMeta = THEME_PRESETS[aiConfig.preset];
  const waNumber = settings?.admissionsWhatsapp || "9779800000001";
  const spacingClass =
    aiConfig.density === "compact"
      ? "space-y-14 pb-16"
      : aiConfig.density === "editorial"
      ? "space-y-24 pb-24"
      : "space-y-20 pb-20";

  const sections: Record<SectionKey, React.ReactNode> = {
    HERO: (
      <section
        key="HERO"
        className="relative overflow-hidden pt-12 lg:pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-oxford-800 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-oxford-900 via-oxford-950 to-oxford-950"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-oxford-900 border border-brass-400/30">
                <Sparkles className="w-3.5 h-3.5 text-brass-400" />
                <span className="text-[11px] font-mono uppercase tracking-widest text-brass-300 font-semibold">
                  {settings?.tagline || "Sanctuary • Academy • Living"} • {presetMeta.name.split(" ")[0]}
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-50 leading-[1.08]">
                {settings?.heroHeadline ||
                  "A Sanctuary for Relentless Focus & Scholarly Triumph."}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {settings?.heroSubheadline ||
                  "Nepal's unified academic hub: 24/7 soundproof self-study desks, DRM-secured hybrid Zoom coaching, and executive boys hostel suites."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/study-space"
                  className="px-5 py-3.5 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-widest shadow-xl flex items-center gap-2 transition-all"
                >
                  <Armchair className="w-4 h-4" />
                  <span>Reserve Study Desk</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/inquiry"
                  className="px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Inquire on WhatsApp</span>
                </Link>

                <Link
                  href="/services"
                  className="px-5 py-3.5 rounded-xl bg-oxford-800 hover:bg-oxford-700 text-slate-100 font-semibold text-xs uppercase tracking-widest border border-oxford-700 flex items-center gap-2 transition-all"
                >
                  <span>Explore Services</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {settings?.heroImageUrl && (
                <div className="rounded-2xl overflow-hidden border border-oxford-800 shadow-2xl aspect-[16/10] bg-oxford-900">
                  <img
                    src={settings.heroImageUrl}
                    alt="Chapter One Campus Sanctuary"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 text-xs">
                <Link
                  href="/study-space"
                  className="p-3.5 rounded-xl bg-oxford-900/80 border border-oxford-800 hover:border-brass-400/50 transition-colors"
                >
                  <Armchair className="w-4 h-4 text-brass-400 mb-1.5" />
                  <p className="font-bold text-slate-100">48 Desks</p>
                  <p className="text-[11px] text-slate-400">24/7 Shifts</p>
                </Link>
                <Link
                  href="/coaching"
                  className="p-3.5 rounded-xl bg-oxford-900/80 border border-oxford-800 hover:border-rose-400/50 transition-colors"
                >
                  <GraduationCap className="w-4 h-4 text-rose-400 mb-1.5" />
                  <p className="font-bold text-slate-100">Zoom + DRM</p>
                  <p className="text-[11px] text-slate-400">Anti-Piracy</p>
                </Link>
                <Link
                  href="/hostel"
                  className="p-3.5 rounded-xl bg-oxford-900/80 border border-oxford-800 hover:border-sky-400/50 transition-colors"
                >
                  <Building2 className="w-4 h-4 text-sky-400 mb-1.5" />
                  <p className="font-bold text-slate-100">Boys Hostel</p>
                  <p className="text-[11px] text-slate-400">3 Meals + Wi-Fi</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    SERVICES: (
      <section key="SERVICES" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
              CMS-Managed Offerings
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Our Core Services & Facilities
            </h2>
          </div>
          <Link
            href="/services"
            className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1"
          >
            <span>View Full Catalog & Multi-Photo Galleries</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {services.map((svc, idx) => {
            const cover = svc.photos.find((p) => p.isCover) || svc.photos[0];
            const colClass = resolveGridCardClasses(services.length, idx, aiConfig.density);
            return (
              <div
                key={svc.id}
                className={`${colClass} rounded-2xl bg-oxford-900/90 border border-oxford-800 hover:border-brass-400/50 overflow-hidden shadow-xl flex flex-col justify-between transition-all`}
              >
                <div>
                  {cover && (
                    <Link
                      href={`/services/${svc.slug}`}
                      className="block relative aspect-[16/10] bg-oxford-950 overflow-hidden group"
                    >
                      <img
                        src={cover.url}
                        alt={cover.altText || svc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {svc.photos.length > 1 && (
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
                          <Images className="w-3 h-3 text-brass-300" />
                          {svc.photos.length}
                        </span>
                      )}
                    </Link>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-brass-300">{svc.category.replace("_", " ")}</span>
                      <span className="text-emerald-400 font-bold">{svc.priceLabel}</span>
                    </div>
                    <Link href={`/services/${svc.slug}`}>
                      <h3 className="font-serif text-lg font-bold text-slate-100 hover:text-brass-200">
                        {svc.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-400 line-clamp-2">{svc.shortSummary}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center gap-2">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="flex-1 py-2 rounded-lg bg-oxford-800 hover:bg-oxford-700 text-xs font-semibold text-slate-200 text-center border border-oxford-700"
                  >
                    Details
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      waNumber,
                      svc.whatsappTemplate || `Namaste Chapter One! Inquiring about ${svc.title}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    ),

    STUDY_MATRIX: (
      <section key="STUDY_MATRIX" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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
    ),

    TESTIMONIALS:
      testimonials.length > 0 ? (
        <section key="TESTIMONIALS" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
                Scholars & Rankers
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
                Verified Results & Student Voices
              </h2>
            </div>
            <Link
              href="/about"
              className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Meet Faculty & Hall of Fame</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-oxford-800">
                  <p className="font-serif font-bold text-sm text-slate-100">{t.studentName}</p>
                  <p className="text-[11px] font-mono text-brass-300">{t.examAndRank}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null,

    BLOGS:
      blogs.length > 0 ? (
        <section key="BLOGS" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
                Chapter One Journal
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
                Latest Exam Guides & Photo Blogs
              </h2>
            </div>
            <Link
              href="/blogs"
              className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Read All Articles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {blogs.map((blog, idx) => {
              const cover = blog.photos.find((p) => p.isCover) || blog.photos[0];
              const colClass = resolveGridCardClasses(blogs.length, idx, aiConfig.density);
              return (
                <Link
                  key={blog.id}
                  href={`/blogs/${blog.slug}`}
                  className={`${colClass} rounded-2xl bg-oxford-900/80 border border-oxford-800 hover:border-brass-400/50 overflow-hidden shadow-lg flex flex-col justify-between group transition-all`}
                >
                  <div>
                    {cover && (
                      <div className="relative aspect-[16/10] bg-oxford-950 overflow-hidden">
                        <img
                          src={cover.url}
                          alt={cover.altText || blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {blog.photos.length > 1 && (
                          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
                            <Images className="w-3 h-3 text-brass-300" />
                            {blog.photos.length}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <span className="text-brass-300 font-bold">{blog.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {blog.readingMinutes}m
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-bold text-slate-100 group-hover:text-brass-200 line-clamp-2">
                        {blog.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{blog.excerpt}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null,

    YOUTUBE: (
      <section key="YOUTUBE" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <YouTubeFeed />
      </section>
    ),

    SOCIAL_SHOWCASE: (
      <section key="SOCIAL_SHOWCASE" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SocialShowcaseSection links={socialLinks} showcase={socialShowcase} />
      </section>
    ),

    EXAMS: (
      <section key="EXAMS" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Aspirant Command Center
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100">
            Upcoming Exam Radar & Alerts
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Track Lok Sewa, CEE, IOE, and competitive test windows with instant WhatsApp updates.
          </p>
        </div>
        <ExamTimeline />
      </section>
    ),

    MAP_INQUIRY: (
      <section key="MAP_INQUIRY" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
              Visit or Message Us
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-100 mt-1">
              Campus Location & WhatsApp Inquiry
            </h2>
          </div>
          <Link
            href="/contact"
            className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Open Full Contact Page</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <BranchMapSection branches={branches} />

        <div className="p-6 sm:p-8 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
          <h3 className="font-serif text-2xl font-bold text-slate-100">
            Quick Admissions Inquiry (Routes Directly to WhatsApp)
          </h3>
          <WhatsAppInquiryForm sourcePage="/" />
        </div>
      </section>
    ),
  };

  return (
    <div className={spacingClass}>
      {aiConfig.sectionOrder.map((secKey) => sections[secKey] || null)}
    </div>
  );
}
