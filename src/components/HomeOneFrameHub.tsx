"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Armchair,
  Newspaper,
  Youtube,
  Share2,
  Camera,
  ArrowRight,
  Clock,
  Images,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

type HubTab =
  | "SERVICES"
  | "SHIFTS"
  | "CAMPUS"
  | "BLOGS"
  | "YOUTUBE_EXAMS"
  | "SOCIAL";

interface HomeOneFrameHubProps {
  defaultTab?: HubTab;
  whatsappNumber: string;
  services: Array<{
    id: string;
    slug: string;
    title: string;
    category: string;
    priceLabel: string;
    shortSummary: string;
    coverUrl?: string | null;
    photoCount: number;
    whatsappTemplate?: string | null;
  }>;
  shifts: Array<{
    id: string;
    code: string;
    name: string;
    timeRange: string;
    monthlyPrice: number;
    badgeText: string;
  }>;
  blogs: Array<{
    id: string;
    slug: string;
    title: string;
    category: string;
    readingMinutes: number;
    coverUrl?: string | null;
    photoCount: number;
  }>;
  videos: Array<{
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: string;
    category: string;
  }>;
  exams: Array<{
    id: string;
    examName: string;
    examDate: string;
    status: string;
  }>;
  socialLinks: Array<{
    id: string;
    platform: string;
    label: string;
    handle: string;
    url: string;
    followerCountText?: string | null;
  }>;
  showcase: Array<{
    id: string;
    platform: string;
    title: string;
    postUrl: string;
    thumbnailUrl?: string | null;
    publishedLabel?: string | null;
  }>;
}

const CAMPUS_PHOTOS = [
  {
    src: "/images/satdobato/study-cubicles.jpg",
    title: "Curved Birch Study Cubicles",
    sub: "Warm shelf LED glow & AC comfort",
  },
  {
    src: "/images/satdobato/building-exterior.jpg",
    title: "Satdobato Campus Building",
    sub: "Behind Sapana Ko Ghar (<50m from Ring Road)",
  },
  {
    src: "/images/satdobato/entrance-signage.jpg",
    title: "Main Entrance Signage",
    sub: "Glass door & forest-green/white corridor",
  },
  {
    src: "/images/satdobato/interior-bookshelves.jpg",
    title: "Wall Reference Library",
    sub: "Subject books & exam resources",
  },
  {
    src: "/images/satdobato/banner-hero.png",
    title: "Study Space & Tuition Center",
    sub: "School, +2 Science/Mgmt, Entrance Prep",
  },
  {
    src: "/images/satdobato/brochure.jpg",
    title: "Official 3-Panel Brochure",
    sub: "Fan Rs. 3,000 • AC Rs. 4,500 • Amenities",
  },
];

export default function HomeOneFrameHub({
  defaultTab = "SERVICES",
  whatsappNumber,
  services,
  shifts,
  blogs,
  videos,
  exams,
  socialLinks,
  showcase,
}: HomeOneFrameHubProps) {
  const [activeTab, setActiveTab] = useState<HubTab>(defaultTab);

  const tabs: Array<{ id: HubTab; label: string; icon: typeof Briefcase }> = [
    { id: "SERVICES", label: "Services", icon: Briefcase },
    { id: "SHIFTS", label: "Packages & Shifts", icon: Armchair },
    { id: "CAMPUS", label: "Campus Photos", icon: Camera },
    { id: "BLOGS", label: "Study Blogs", icon: Newspaper },
    { id: "YOUTUBE_EXAMS", label: "Notes & Exams", icon: Youtube },
    { id: "SOCIAL", label: "Social Media", icon: Share2 },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border-2 border-classroom-mintBorder bg-white p-4 sm:p-6 shadow-md space-y-5">
        {/* Compact Header + Scrollable Mobile Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-classroom-mintBorder pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? "bg-classroom-forest text-white font-bold shadow-sm"
                      : "bg-classroom-mint text-classroom-forestDark hover:bg-classroom-mintDeep border border-classroom-mintBorder"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={
              activeTab === "SERVICES"
                ? "/services"
                : activeTab === "SHIFTS" || activeTab === "CAMPUS"
                ? "/study-space"
                : activeTab === "BLOGS"
                ? "/blogs"
                : activeTab === "YOUTUBE_EXAMS"
                ? "/resources"
                : "/contact"
            }
            className="text-xs font-bold text-classroom-forest hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Open Full View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Tab 1: Concise Services Cards */}
        {activeTab === "SERVICES" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services.slice(0, 3).map((svc) => (
              <div
                key={svc.id}
                className="rounded-xl bg-classroom-cream border border-classroom-birchBorder overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {svc.coverUrl && (
                    <Link href={`/services/${svc.slug}`} className="block relative aspect-[16/9]">
                      <img
                        src={svc.coverUrl}
                        alt={svc.title}
                        className="w-full h-full object-cover"
                      />
                      {svc.photoCount > 1 && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-classroom-forestDark/85 text-[10px] font-mono text-white flex items-center gap-1">
                          <Images className="w-3 h-3 text-brass-300" />
                          {svc.photoCount}
                        </span>
                      )}
                    </Link>
                  )}
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono gap-2">
                      <span className="text-brass-700 font-bold truncate">
                        {svc.category.replace("_", " ")}
                      </span>
                      <span className="text-emerald-700 font-bold shrink-0">{svc.priceLabel}</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-classroom-forestDark line-clamp-1">
                      {svc.title}
                    </h3>
                    <p className="text-xs text-classroom-bodyInk line-clamp-2">{svc.shortSummary}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex gap-2">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="flex-1 py-2 rounded-lg bg-white border border-classroom-mintBorder text-xs font-semibold text-center text-classroom-forestDark hover:bg-classroom-mint"
                  >
                    Details &amp; Photos
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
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
            ))}
          </div>
        )}

        {/* Tab 2: Packages & Study Shifts Showcase */}
        {activeTab === "SHIFTS" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {shifts.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-xl bg-classroom-cream border border-classroom-birchBorder space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono gap-1">
                    <span className="px-2 py-0.5 rounded bg-classroom-mint text-classroom-forest font-bold">
                      {s.badgeText}
                    </span>
                    <span className="text-emerald-700 font-bold shrink-0">
                      Rs. {s.monthlyPrice.toLocaleString()}/mo
                    </span>
                  </div>
                  <h4 className="font-serif text-sm font-bold text-classroom-forestDark">{s.name}</h4>
                  <p className="text-[11px] font-mono text-classroom-sageInk flex items-center gap-1">
                    <Clock className="w-3 h-3 text-brass-600 shrink-0" />
                    <span>{s.timeRange}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-classroom-mint border border-classroom-mintBorder">
              <p className="text-xs text-classroom-forestDark font-medium">
                Regular Fan Room (Rs. 3,000) &amp; AC Room (Rs. 4,500) plans • Festive 20% Off active • Desks allotted directly at Satdobato desk.
              </p>
              <Link
                href="/study-space"
                className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-classroom-forest text-white font-bold text-xs uppercase tracking-wider text-center shrink-0 hover:bg-classroom-forestHover"
              >
                Explore Study Space →
              </Link>
            </div>
          </div>
        )}

        {/* Tab 3: Real Satdobato Building, Cubicles & Brochure Gallery */}
        {activeTab === "CAMPUS" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CAMPUS_PHOTOS.map((photo, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-classroom-cream border border-classroom-birchBorder overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-classroom-forestDark">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <h4 className="font-serif text-sm font-bold text-classroom-forestDark">{photo.title}</h4>
                  <p className="text-[11px] text-classroom-sageInk">{photo.sub}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Study Blogs Summary */}
        {activeTab === "BLOGS" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {blogs.slice(0, 3).map((b) => (
              <Link
                key={b.id}
                href={`/blogs/${b.slug}`}
                className="rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest overflow-hidden flex flex-col group transition-colors"
              >
                {b.coverUrl && (
                  <div className="relative aspect-[16/9]">
                    <img
                      src={b.coverUrl}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {b.photoCount > 1 && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-classroom-forestDark/85 text-[10px] font-mono text-white flex items-center gap-1">
                        <Images className="w-3 h-3 text-brass-300" />
                        {b.photoCount}
                      </span>
                    )}
                  </div>
                )}
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-classroom-sageInk">
                    <span className="text-brass-700 font-bold">{b.category}</span>
                    <span>•</span>
                    <span>{b.readingMinutes}m read</span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-classroom-forestDark line-clamp-2">
                    {b.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Tab 5: Notes & Exam Dates Compact Grid */}
        {activeTab === "YOUTUBE_EXAMS" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {videos.slice(0, 2).map((v) => (
                <Link
                  key={v.id}
                  href="/resources"
                  className="rounded-xl bg-classroom-cream border border-classroom-birchBorder overflow-hidden group"
                >
                  <div className="relative aspect-video">
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-classroom-forestDark/85 text-[10px] font-mono text-white">
                      {v.duration}
                    </span>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-mono text-rose-700 font-bold">{v.category}</span>
                    <h4 className="font-serif text-xs font-bold text-classroom-forestDark line-clamp-2 mt-0.5">
                      {v.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>

            <div className="lg:col-span-5 p-4 rounded-xl bg-classroom-mint border border-classroom-mintBorder space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-serif font-bold text-classroom-forestDark">Upcoming Exam Dates</span>
                <Link href="/resources" className="text-[11px] font-bold text-classroom-forest hover:underline">
                  All Alerts →
                </Link>
              </div>
              <div className="space-y-2">
                {exams.slice(0, 3).map((ex) => (
                  <div
                    key={ex.id}
                    className="p-2.5 rounded-lg bg-white border border-classroom-mintBorder flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-classroom-forestDark truncate">{ex.examName}</span>
                    <span className="font-mono text-[10px] text-rose-700 font-bold shrink-0">
                      {ex.examDate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: Social Media Showcase */}
        {activeTab === "SOCIAL" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {socialLinks.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest text-xs space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-brass-700 font-bold">
                      {s.platform.replace(/_/g, " ")}
                    </span>
                    <ExternalLink className="w-3 h-3 text-classroom-sageInk" />
                  </div>
                  <p className="font-bold text-classroom-forestDark truncate">{s.label}</p>
                  <p className="text-[10px] font-mono text-emerald-700 font-semibold truncate">
                    {s.followerCountText || s.handle}
                  </p>
                </a>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {showcase.slice(0, 3).map((item) => (
                <a
                  key={item.id}
                  href={item.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest flex items-center gap-3"
                >
                  {item.thumbnailUrl && (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-16 h-12 rounded object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-classroom-forest font-bold">{item.platform}</span>
                    <p className="text-xs font-bold text-classroom-forestDark line-clamp-2">{item.title}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
