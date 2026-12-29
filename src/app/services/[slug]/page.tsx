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
    service.category === "STUDY_SPACE" || service.category === "COACHING"
      ? (service.category as "STUDY_SPACE" | "COACHING")
      : "GENERAL";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-xs font-bold text-classroom-forest hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Services</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <span className="px-2.5 py-1 rounded bg-classroom-mint border border-classroom-mintBorder text-[10px] font-mono uppercase text-classroom-forest font-bold">
              {service.category.replace("_", " ")}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-classroom-forestDark">
              {service.title}
            </h1>
            <p className="text-base text-classroom-bodyInk leading-relaxed">
              {service.shortSummary}
            </p>
          </div>

          <GalleryRenderer
            photos={service.photos}
            layoutPreference={service.layoutStyle}
            titleFallback={service.title}
          />

          <div className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <h2 className="font-serif text-2xl font-bold text-classroom-forestDark">
              Program Details & Inclusions
            </h2>
            <p className="text-sm text-classroom-bodyInk leading-relaxed whitespace-pre-line">
              {service.fullDescription}
            </p>

            {features.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-classroom-mintBorder">
                {features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-classroom-cream border border-classroom-mintBorder text-xs text-classroom-bodyInk flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border-2 border-classroom-mintBorder p-6 sm:p-8 shadow-md space-y-6 sticky top-24">
          <div className="border-b border-classroom-mintBorder pb-4">
            <p className="text-xs font-mono uppercase text-classroom-sageInk">
              Investment & Plan
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-serif text-3xl font-bold text-classroom-forest">
                {service.priceLabel}
              </span>
              <span className="text-xs font-mono text-classroom-sageInk">
                / {service.billingCycle}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
              Inquire via WhatsApp
            </h3>
            <p className="text-xs text-classroom-sageInk">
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
