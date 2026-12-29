"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Sparkles, ArrowRight, MessageCircle, Megaphone, Clock } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface SplashOfferItem {
  id: string;
  title: string;
  subtitle?: string | null;
  badgeText?: string | null;
  bannerImageUrl?: string | null;
  ctaLabel: string;
  ctaUrl: string;
  whatsappPrefillText?: string | null;
  type: string;
  targetPages: string;
  expiresAt?: string | null;
  showOncePerSession: boolean;
}

export default function SplashOfferOverlay() {
  const pathname = usePathname();
  const [ticker, setTicker] = useState<SplashOfferItem | null>(null);
  const [modalOffer, setModalOffer] = useState<SplashOfferItem | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState("9779765012316");
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    // Do not show marketing splash modals inside Admin or Login routes
    if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
      setModalVisible(false);
      return;
    }

    let active = true;
    fetch("/api/site/bootstrap")
      .then((r) => r.json())
      .then((data) => {
        if (!active || !Array.isArray(data?.offers)) return;
        if (data?.settings?.admissionsWhatsapp) {
          setWhatsappNumber(data.settings.admissionsWhatsapp);
        }

        const offers = data.offers as SplashOfferItem[];
        const topTicker = offers.find((o) => o.type === "TOP_TICKER") || null;
        setTicker(topTicker);

        const splash = offers.find((o) => {
          if (o.type !== "SPLASH_MODAL") return false;
          try {
            const pages = JSON.parse(o.targetPages || '["*"]') as string[];
            return pages.includes("*") || pages.includes(pathname);
          } catch {
            return true;
          }
        });

        if (splash) {
          const seenKey = `ch1_splash_seen_${splash.id}`;
          const alreadySeen =
            splash.showOncePerSession &&
            typeof window !== "undefined" &&
            sessionStorage.getItem(seenKey) === "1";

          if (!alreadySeen) {
            setModalOffer(splash);
            setModalVisible(true);
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [pathname]);

  const dismissModal = () => {
    if (modalOffer && typeof window !== "undefined") {
      sessionStorage.setItem(`ch1_splash_seen_${modalOffer.id}`, "1");
    }
    setModalVisible(false);
  };

  return (
    <>
      {/* Admin-Managed Top Notice Ticker */}
      {ticker && !pathname.startsWith("/admin") && (
        <div className="bg-brass-400 text-classroom-forestDark px-4 py-1.5 text-xs font-medium border-b border-brass-500">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-classroom-forest text-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0">
              <Megaphone className="w-3 h-3 text-brass-300" />
              {ticker.badgeText || "NOTICE"}
            </span>
            <span className="font-semibold">{ticker.title}</span>
            <Link
              href={ticker.ctaUrl || "/offers"}
              className="underline font-bold hover:text-black inline-flex items-center gap-1"
            >
              <span>{ticker.ctaLabel}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Admin-Managed Splash Notice & Offer Modal */}
      {modalVisible && modalOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-classroom-forestDark/65 backdrop-blur-sm">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-classroom-forest/25 bg-white shadow-2xl text-classroom-forestDark">
            <button
              type="button"
              onClick={dismissModal}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-black/70 hover:bg-black text-white border border-white/25"
              aria-label="Close notice"
            >
              <X className="w-4 h-4" />
            </button>

            {modalOffer.bannerImageUrl && (
              <div className="relative aspect-[16/8] w-full bg-classroom-cream">
                <img
                  src={modalOffer.bannerImageUrl}
                  alt={modalOffer.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-7 space-y-4">
              {modalOffer.badgeText && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-classroom-mint border border-classroom-mintBorder text-[10px] font-mono font-bold uppercase tracking-wider text-classroom-forest">
                  <Sparkles className="w-3 h-3 text-brass-600" />
                  {modalOffer.badgeText}
                </span>
              )}

              <h3 className="font-serif text-2xl font-bold text-classroom-forestDark leading-snug">
                {modalOffer.title}
              </h3>

              {modalOffer.subtitle && (
                <p className="text-xs sm:text-sm text-classroom-bodyInk leading-relaxed">
                  {modalOffer.subtitle}
                </p>
              )}

              {modalOffer.expiresAt && (
                <p className="text-[11px] font-mono text-brass-700 font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Valid until:{" "}
                    {new Date(modalOffer.expiresAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {modalOffer.whatsappPrefillText && (
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      modalOffer.whatsappPrefillText
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={dismissModal}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{modalOffer.ctaLabel}</span>
                  </a>
                )}

                <Link
                  href={modalOffer.ctaUrl || "/study-space"}
                  onClick={dismissModal}
                  className="py-2.5 px-4 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
