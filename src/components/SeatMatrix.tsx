"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShiftType } from "@/lib/types";
import {
  Armchair,
  Clock,
  MessageCircle,
  Images,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ApiShift {
  id: string;
  code: ShiftType;
  name: string;
  timeRange: string;
  monthlyPrice: number;
  badgeText: string;
  description: string;
}

export interface ShowcaseServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  priceLabel: string;
  billingCycle: string;
  shortSummary: string;
  coverUrl?: string | null;
  photoCount: number;
  whatsappTemplate?: string | null;
  features: string[];
}

interface SeatMatrixProps {
  whatsappNumber?: string;
  studyServices?: ShowcaseServiceItem[];
  initialShifts?: ApiShift[];
}

const SATDOBATO_PHOTOS = [
  {
    src: "/images/satdobato/study-cubicles.jpg",
    title: "Inside Study Hall (AC & Fan Zones)",
    caption: "Individual curved wood partitions with warm under-shelf lamps",
  },
  {
    src: "/images/satdobato/building-exterior.jpg",
    title: "Campus Building Exterior",
    caption: "Olive-green building behind Sapana Ko Ghar (<50m from main road)",
  },
  {
    src: "/images/satdobato/entrance-signage.jpg",
    title: "Main Entrance Door",
    caption: "Chapter One Study Room & Tuition Center entrance",
  },
  {
    src: "/images/satdobato/interior-bookshelves.jpg",
    title: "Wall Reference Bookshelves",
    caption: "Forest-green & white striped walls with reference textbooks",
  },
  {
    src: "/images/satdobato/interior-corridor.jpg",
    title: "Quiet Study Hallway",
    caption: "Acoustic partition corridor with natural daylight",
  },
  {
    src: "/images/satdobato/brochure.jpg",
    title: "Official Brochure & Packages",
    caption: "Fan Room Rs. 3,000 • AC Room Rs. 4,500 • School to Entrance Tuition",
  },
];

export default function SeatMatrix({
  whatsappNumber = "9779765012316",
  studyServices = [],
  initialShifts = [],
}: SeatMatrixProps) {
  const [shifts, setShifts] = useState<ApiShift[]>(initialShifts);
  const [loading, setLoading] = useState(initialShifts.length === 0);

  useEffect(() => {
    if (initialShifts.length > 0) return;
    let active = true;
    fetch("/api/study/seats")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.shifts)) {
          setShifts(data.shifts);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialShifts.length]);

  return (
    <div className="w-full space-y-12">
      {/* Study Room Packages Showcase (Fan & AC Rooms + Timings) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-brass-700 font-bold">
              Packages &amp; Timings (Festive 20% Off Available)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-classroom-forestDark mt-1">
              Study Room Plans in Satdobato
            </h2>
          </div>
          <p className="text-xs text-classroom-sageInk">
            Walk-ins welcome daily 7:00 AM – 10:00 PM • Desks allotted by campus staff.
          </p>
        </div>

        {loading ? (
          <div className="p-6 rounded-2xl bg-white border border-classroom-mintBorder text-xs text-classroom-sageInk">
            Loading study room packages...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {shifts.map((shift) => (
              <div
                key={shift.id}
                className="rounded-2xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest p-5 shadow-md flex flex-col justify-between space-y-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-classroom-mint border border-classroom-mintBorder text-[10px] font-mono uppercase font-bold text-classroom-forest">
                      {shift.badgeText}
                    </span>
                    <span className="font-mono text-sm font-bold text-emerald-700 shrink-0">
                      Rs. {shift.monthlyPrice.toLocaleString()}/mo
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
                      {shift.name}
                    </h3>
                    <p className="text-xs font-mono text-classroom-forest mt-1 flex items-center gap-1.5 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-brass-600 shrink-0" />
                      <span>{shift.timeRange}</span>
                    </p>
                  </div>

                  <p className="text-xs text-classroom-bodyInk leading-relaxed">
                    {shift.description}
                  </p>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    whatsappNumber,
                    `Namaste Chapter One Satdobato! I want to inquire about the ${shift.name} (${shift.timeRange} - Rs. ${shift.monthlyPrice.toLocaleString()}/mo).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Inquire on WhatsApp</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Real Building & Interior Photo Tour */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-brass-700 font-bold">
              Real Building, Interior &amp; Brochure
            </span>
            <h2 className="font-serif text-2xl font-bold text-classroom-forestDark mt-0.5">
              Inside Satdobato Reading Hall
            </h2>
          </div>
          <Link
            href="/contact"
            className="text-xs font-bold text-classroom-forest hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>Google Map Directions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SATDOBATO_PHOTOS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white border border-classroom-mintBorder overflow-hidden shadow-sm"
            >
              <div className="relative aspect-[16/10] bg-classroom-forestDark">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-serif text-sm font-bold text-classroom-forestDark">{item.title}</h3>
                <p className="text-xs text-classroom-sageInk">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campus-Managed Assignment Notice Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-classroom-mint border-2 border-classroom-forest/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-classroom-forest text-brass-300 flex items-center justify-center shrink-0">
            <Armchair className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-base sm:text-lg font-bold text-classroom-forestDark">
              How Desk Allotment Works at Chapter One
            </h3>
            <p className="text-xs text-classroom-bodyInk leading-relaxed max-w-2xl">
              No online reservation is needed. Call `01-5417111` / WhatsApp `9765012316` or drop by behind Sapana Ko Ghar, Satdobato — choose Fan or AC zone, and our desk assigns your personal study cubicle directly (viewable read-only in Student Portal).
            </p>
          </div>
        </div>

        <Link
          href="/inquiry"
          className="px-5 py-3 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-brass-300" />
          <span>Send Inquiry</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Study Room Service Catalog Cards */}
      {studyServices.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-brass-700 font-bold">
                Programs &amp; Passes
              </span>
              <h2 className="font-serif text-2xl font-bold text-classroom-forestDark mt-0.5">
                Study Space Services
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-bold text-classroom-forest hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>All Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studyServices.map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl bg-white border border-classroom-mintBorder hover:border-classroom-forest overflow-hidden shadow-md flex flex-col justify-between transition-all"
              >
                <div>
                  {svc.coverUrl && (
                    <Link
                      href={`/services/${svc.slug}`}
                      className="block relative aspect-[16/10] w-full bg-classroom-forestDark overflow-hidden group"
                    >
                      <img
                        src={svc.coverUrl}
                        alt={svc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {svc.photoCount > 1 && (
                        <div className="absolute bottom-3 right-3 px-2 py-1 rounded bg-classroom-forestDark/85 text-[10px] font-mono text-white flex items-center gap-1">
                          <Images className="w-3 h-3 text-brass-300" />
                          <span>{svc.photoCount} Photos</span>
                        </div>
                      )}
                    </Link>
                  )}

                  <div className="p-5 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-emerald-700">
                        {svc.priceLabel}
                      </span>
                      <span className="text-[11px] font-mono text-classroom-sageInk">
                        / {svc.billingCycle}
                      </span>
                    </div>

                    <Link href={`/services/${svc.slug}`}>
                      <h3 className="font-serif text-lg font-bold text-classroom-forestDark hover:text-classroom-forest transition-colors">
                        {svc.title}
                      </h3>
                    </Link>

                    <p className="text-xs text-classroom-bodyInk leading-relaxed">
                      {svc.shortSummary}
                    </p>

                    {svc.features.length > 0 && (
                      <ul className="space-y-1.5 pt-1">
                        {svc.features.slice(0, 3).map((feat, fIdx) => (
                          <li
                            key={fIdx}
                            className="text-[11px] text-classroom-sageInk flex items-start gap-2"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-classroom-forest shrink-0 mt-0.5" />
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
                    className="flex-1 py-2.5 px-3 rounded-xl bg-classroom-cream hover:bg-classroom-mint text-classroom-forestDark border border-classroom-birchBorder text-xs font-semibold text-center"
                  >
                    Photos &amp; Details
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      whatsappNumber,
                      svc.whatsappTemplate ||
                        `Namaste Chapter One Satdobato! I want details about ${svc.title} (${svc.priceLabel}).`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
