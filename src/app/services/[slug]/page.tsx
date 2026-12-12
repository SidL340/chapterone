import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import GalleryRenderer from "@/components/GalleryRenderer";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const service = await prisma.service.findUnique({
    where: { slug: params.slug },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });

  if (!service || !service.isPublished) {
    notFound();
  }

  let features: string[] = [];
  try {
    features = JSON.parse(service.featuresJson || "[]");
  } catch {}

  const verticalGuess =
    service.category === "STUDY_SPACE" ||
    service.category === "COACHING" ||
    service.category === "HOSTEL"
      ? (service.category as "STUDY_SPACE" | "COACHING" | "HOSTEL")
      : "GENERAL";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-xs font-semibold text-brass-400 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Services</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <span className="px-2.5 py-1 rounded bg-oxford-900 border border-brass-400/30 text-[10px] font-mono uppercase text-brass-300 font-bold">
              {service.category.replace("_", " ")}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-50">
              {service.title}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              {service.shortSummary}
            </p>
          </div>

          <GalleryRenderer
            photos={service.photos}
            layoutPreference={service.layoutStyle}
            titleFallback={service.title}
          />

          <div className="p-6 rounded-2xl bg-oxford-900/70 border border-oxford-800 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-100">
              Program Details & Inclusions
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {service.fullDescription}
            </p>

            {features.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-oxford-800">
                {features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 text-xs text-slate-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 sm:p-8 shadow-xl space-y-6 sticky top-24">
          <div className="border-b border-oxford-800 pb-4">
            <p className="text-xs font-mono uppercase text-slate-400">
              Investment & Plan
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-serif text-3xl font-bold text-brass-300">
                {service.priceLabel}
              </span>
              <span className="text-xs font-mono text-slate-400">
                / {service.billingCycle}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Inquire & Book via WhatsApp
            </h3>
            <p className="text-xs text-slate-400">
              Submit your number below to log your request and launch an instant WhatsApp chat with our admissions team.
            </p>
          </div>

          <WhatsAppInquiryForm
            defaultVertical={verticalGuess}
            serviceId={service.id}
            serviceTitle={service.title}
            sourcePage={`/services/${service.slug}`}
            compact
          />
        </div>
      </div>
    </div>
  );
}
