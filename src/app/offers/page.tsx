import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/utils";
import { Megaphone, Sparkles, Clock, MessageCircle, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Offers & Notices | Chapter One Study Room Satdobato",
  description:
    "Active Festive 20% Off study room packages, Fan & AC cubicle offers, and official notices from Chapter One Satdobato.",
};

export default async function OffersPage() {
  const now = new Date();
  const [offers, settings] = await Promise.all([
    prisma.splashOffer.findMany({
      where: {
        isActive: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const waNumber = settings?.admissionsWhatsapp || "9779765012316";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="space-y-3 max-w-3xl border-b-2 border-classroom-mintBorder pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass-100 border border-brass-400 text-xs font-mono font-bold text-brass-800">
          <Megaphone className="w-3.5 h-3.5" />
          <span>Active Notices & Scholarships</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-classroom-forestDark">
          Official Offers & Admissions Notices
        </h1>
        <p className="text-sm sm:text-base text-classroom-bodyInk leading-relaxed">
          Explore active seasonal offers including 20% off study room packages and special Satdobato admission notices directly via WhatsApp.
        </p>
      </div>

      {offers.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border-2 border-classroom-mintBorder text-center text-sm text-classroom-sageInk">
          No active promotional offers at the moment. Check back soon or inquire directly for scholarship eligibility.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest overflow-hidden shadow-md flex flex-col justify-between transition-all"
            >
              <div>
                {offer.bannerImageUrl && (
                  <div className="relative aspect-[16/9] w-full bg-classroom-cream">
                    <img
                      src={offer.bannerImageUrl}
                      alt={offer.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-brass-100 border border-brass-400 text-[10px] font-mono font-bold text-brass-800 uppercase">
                      <Sparkles className="w-3 h-3" />
                      {offer.badgeText || offer.type}
                    </span>
                    {offer.expiresAt && (
                      <span className="text-[10px] font-mono text-amber-800 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(offer.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-xl font-bold text-classroom-forestDark">
                    {offer.title}
                  </h2>

                  {offer.subtitle && (
                    <p className="text-xs text-classroom-bodyInk leading-relaxed">
                      {offer.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-6 pt-0 flex flex-wrap gap-2">
                {offer.whatsappPrefillText && (
                  <a
                    href={buildWhatsAppUrl(waNumber, offer.whatsappPrefillText)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{offer.ctaLabel}</span>
                  </a>
                )}

                <Link
                  href="/inquiry"
                  className="py-2.5 px-3.5 rounded-xl bg-classroom-mint hover:bg-classroom-mintDeep text-classroom-forest border border-classroom-mintBorder text-xs font-bold flex items-center gap-1"
                >
                  <span>Inquire</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
