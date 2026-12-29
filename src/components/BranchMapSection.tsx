"use client";

import { useState } from "react";
import { MapPin, Phone, Clock, MessageCircle, ExternalLink, Star } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface BranchData {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  whatsappNumber: string;
  email?: string | null;
  googleMapsEmbedUrl?: string | null;
  googleMapsPlaceUrl?: string | null;
  openingHours: string;
  isPrimary: boolean;
}

export default function BranchMapSection({ branches }: { branches: BranchData[] }) {
  const [activeId, setActiveId] = useState(
    branches.find((b) => b.isPrimary)?.id || branches[0]?.id || ""
  );

  if (branches.length === 0) return null;
  const active = branches.find((b) => b.id === activeId) || branches[0];

  return (
    <div className="space-y-6">
      {branches.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {branches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveId(b.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                b.id === active.id
                  ? "bg-classroom-forest text-white font-bold"
                  : "bg-white border border-classroom-mintBorder text-classroom-bodyInk hover:bg-classroom-mint"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 relative z-10 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-md space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-brass-700 font-bold">
                Campus Location • {active.city}
              </span>
              <a
                href="https://share.google/ExZLFi6WiaVMDP9tr"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono text-brass-700 font-bold hover:underline"
              >
                <Star className="w-3 h-3 fill-brass-500 text-brass-600" />
                <span>5.0★ Reviews</span>
              </a>
            </div>
            <h3 className="font-serif text-2xl font-bold text-classroom-forestDark">
              {active.name}
            </h3>

            {/* Building & Entrance Quick Visual Cue */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="relative h-20 rounded-lg overflow-hidden border border-classroom-mintBorder">
                <img
                  src="/images/satdobato/building-exterior.jpg"
                  alt="Building behind Sapana Ko Ghar"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-classroom-forestDark/90 text-[9px] font-mono text-white">
                  Building
                </span>
              </div>
              <div className="relative h-20 rounded-lg overflow-hidden border border-classroom-mintBorder">
                <img
                  src="/images/satdobato/entrance-signage.jpg"
                  alt="Chapter One entrance door banner"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-classroom-forestDark/90 text-[9px] font-mono text-brass-300">
                  Entrance Sign
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-classroom-bodyInk pt-1">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-classroom-forest shrink-0 mt-0.5" />
                <span>{active.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-classroom-forest shrink-0" />
                <span className="font-mono font-semibold">{active.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-classroom-forest shrink-0" />
                <span>{active.openingHours}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-classroom-mintBorder">
            <a
              href={buildWhatsAppUrl(
                active.whatsappNumber,
                `Namaste ${active.name}! I would like directions and admission details.`
              )}
              target="_blank"
              rel="noreferrer"
              className="flex-1 min-w-[140px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Campus</span>
            </a>

            {active.googleMapsPlaceUrl && (
              <a
                href={active.googleMapsPlaceUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-4 rounded-xl bg-classroom-mint hover:bg-classroom-mintDeep text-classroom-forestDark border border-classroom-mintBorder text-xs font-bold flex items-center gap-1.5"
              >
                <span>Open Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 relative z-0 rounded-2xl overflow-hidden border-2 border-classroom-mintBorder bg-classroom-mint shadow-md h-[280px] sm:h-[340px] lg:h-[380px]">
          {active.googleMapsEmbedUrl ? (
            <iframe
              title={`Google Map - ${active.name}`}
              src={active.googleMapsEmbedUrl}
              className="w-full h-full border-0 block"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="h-full flex items-center justify-center p-8 text-xs text-classroom-sageInk">
              Google Map embed can be configured from Admin Hub → Google Map &amp; Branches.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
