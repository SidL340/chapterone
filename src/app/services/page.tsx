import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parseAiDesignConfig, resolveGridCardClasses } from "@/lib/ai-layout";
import { buildWhatsAppUrl } from "@/lib/utils";
import { ArrowRight, Briefcase, MessageCircle, Images, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services & Facilities | Chapter One Nepal",
  description:
    "Explore Chapter One's 24/7 Self-Study Sanctuary, Hybrid Live Coaching, Boys Hostel Suites, Lockers, and Mentorship plans.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams?: { category?: string };
}) {
  const activeCategory = searchParams?.category || "ALL";

  const [services, settings] = await Promise.all([
    prisma.service.findMany({
      where: {
        isPublished: true,
        ...(activeCategory !== "ALL" ? { category: activeCategory } : {}),
      },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const aiConfig = parseAiDesignConfig(settings?.aiDesignConfigJson);
  const waNumber = settings?.admissionsWhatsapp || "9779800000001";
  const categories = ["ALL", "STUDY_SPACE", "COACHING", "HOSTEL", "MENTORSHIP", "LOCKER"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-oxford-800 pb-8">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Dynamic Service Catalog • {services.length} Programs</span>
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
            Chapter One Services & Programs
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every desk shift, coaching course, and boys hostel suite managed with transparent pricing and multi-photo facility galleries.
          </p>
        </div>

        <Link
          href="/inquiry"
          className="px-5 py-3 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 self-start md:self-auto"
        >
          <span>Custom Bundle Inquiry</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={cat === "ALL" ? "/services" : `/services?category=${cat}`}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeCategory === cat
                ? "bg-brass-500 text-oxford-950 font-bold"
                : "bg-oxford-900 border border-oxford-800 text-slate-300 hover:text-white"
            }`}
          >
            {cat === "ALL" ? "All Services" : cat.replace("_", " ")}
          </Link>
        ))}
      </div>

      {/* Orphan-Free AI Adaptive Grid */}
      {services.length === 0 ? (
        <div className="p-12 rounded-2xl bg-oxford-900 border border-oxford-800 text-center text-sm text-slate-400">
          No published services found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
          {services.map((svc, idx) => {
            const cover =
              svc.photos.find((p) => p.isCover) || svc.photos[0] || null;
            let features: string[] = [];
            try {
              features = JSON.parse(svc.featuresJson || "[]");
            } catch {}

            const colClass = resolveGridCardClasses(
              services.length,
              idx,
              aiConfig.density
            );

            return (
              <div
                key={svc.id}
                className={`${colClass} rounded-2xl bg-oxford-900/90 border border-oxford-800 hover:border-brass-400/50 overflow-hidden shadow-xl flex flex-col justify-between transition-all`}
              >
                <div>
                  {cover && (
                    <Link
                      href={`/services/${svc.slug}`}
                      className="block relative aspect-[16/10] w-full bg-oxford-950 overflow-hidden group"
                    >
                      <img
                        src={cover.url}
                        alt={cover.altText || svc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-oxford-950/85 border border-oxford-800 text-[10px] font-mono text-brass-300">
                        {svc.category.replace("_", " ")}
                      </div>
                      {svc.photos.length > 1 && (
                        <div className="absolute bottom-3 right-3 px-2 py-1 rounded bg-black/75 text-[10px] font-mono text-white flex items-center gap-1">
                          <Images className="w-3 h-3 text-brass-300" />
                          <span>{svc.photos.length} Photos</span>
                        </div>
                      )}
                    </Link>
                  )}

                  <div className="p-6 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-emerald-400">
                        {svc.priceLabel}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        / {svc.billingCycle}
                      </span>
                    </div>

                    <Link href={`/services/${svc.slug}`}>
                      <h2 className="font-serif text-xl font-bold text-slate-100 hover:text-brass-200 transition-colors">
                        {svc.title}
                      </h2>
                    </Link>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {svc.shortSummary}
                    </p>

                    {features.length > 0 && (
                      <ul className="space-y-1.5 pt-2">
                        {features.slice(0, 3).map((feat, fIdx) => (
                          <li
                            key={fIdx}
                            className="text-[11px] text-slate-400 flex items-start gap-2"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-brass-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center gap-2">
                  <Link
                    href={`/services/${svc.slug}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-oxford-800 hover:bg-oxford-700 text-slate-100 border border-oxford-700 text-xs font-semibold text-center"
                  >
                    View Gallery & Details
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      waNumber,
                      svc.whatsappTemplate ||
                        `Namaste Chapter One! I want to inquire about ${svc.title} (${svc.priceLabel}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                    title="Inquire via WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
