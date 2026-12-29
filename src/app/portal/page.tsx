"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  QrCode,
  Armchair,
  GraduationCap,
  CheckCircle2,
  LifeBuoy,
  Send,
  UserCheck,
} from "lucide-react";

interface PortalData {
  user: {
    id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    role: string;
  };
  seatBookings: Array<{
    id: string;
    qrTokenSecret: string;
    monthlyAmount: number;
    status: string;
    endDate: string;
    seat: { seatNumber: string; floor: number; tier: string };
    shift: { name: string; timeRange: string };
  }>;
  enrollments: Array<{
    id: string;
    status: string;
    batch: {
      id: string;
      title: string;
      targetExam: string;
      scheduleText: string;
    };
  }>;
  tickets: Array<{
    id: string;
    category: string;
    subject: string;
    details: string;
    status: string;
    createdAt: string;
  }>;
}

export default function StudentPortalPage() {
  const [data, setData] = useState<PortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ticketCategory, setTicketCategory] = useState<
    "STUDY_DESK" | "COACHING_DRM" | "NOTES_ACCESS" | "GENERAL"
  >("STUDY_DESK");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDetails, setTicketDetails] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const loadPortal = useCallback(async () => {
    try {
      const res = await fetch("/api/portal/overview");
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/portal/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: ticketCategory,
        subject: ticketSubject,
        details: ticketDetails,
      }),
    });
    if (res.ok) {
      setTicketSubject("");
      setTicketDetails("");
      setNotice("Support ticket sent to Chapter One campus desk!");
      await loadPortal();
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-xs text-classroom-sageInk">
        Loading your Chapter One portal...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-classroom-bodyInk">Please sign in to access your portal.</p>
        <Link
          href="/login?next=/portal"
          className="inline-block px-5 py-2.5 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase"
        >
          Sign In →
        </Link>
      </div>
    );
  }

  const activeSeat = data.seatBookings.find((b) => b.status === "ACTIVE");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-classroom-mintBorder pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-classroom-mint border border-classroom-mintBorder text-[10px] font-mono font-bold text-classroom-forest uppercase">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Member Portal • {data.user.role}</span>
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-classroom-forestDark mt-2">
            Welcome, {data.user.name}
          </h1>
          <p className="text-xs font-mono text-classroom-sageInk mt-0.5">
            {data.user.phone || data.user.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/inquiry"
            className="px-3.5 py-2 rounded-lg bg-white border-2 border-classroom-mintBorder text-xs font-semibold text-classroom-forestDark hover:border-classroom-forest"
          >
            WhatsApp Inquiry
          </Link>
          <Link
            href="/coaching"
            className="px-3.5 py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white text-xs font-bold uppercase"
          >
            Coaching Vault
          </Link>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{notice}</span>
        </div>
      )}

      {/* Single-Frame Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm flex flex-col items-center justify-center text-center space-y-3">
          <div className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder text-slate-950">
            <QrCode className="w-24 h-24" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold text-classroom-forestDark">
              {activeSeat?.qrTokenSecret || `CH1-${data.user.id.slice(-6).toUpperCase()}`}
            </p>
            <p className="text-[11px] text-classroom-sageInk mt-0.5">
              Reading Sanctuary Turnstile Pass
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Armchair className="w-5 h-5 text-classroom-forest" />
            <span className="text-[10px] font-mono uppercase text-classroom-sageInk font-semibold">
              View-Only Assignment
            </span>
          </div>
          <h2 className="font-serif text-lg font-bold text-classroom-forestDark">Study Desk</h2>
          {activeSeat ? (
            <div className="text-xs space-y-1 text-classroom-bodyInk">
              <p className="font-mono font-bold text-emerald-700 text-base">
                Assigned Desk #{activeSeat.seat.seatNumber}
              </p>
              <p>{activeSeat.shift.name}</p>
              <p className="text-[11px] text-classroom-sageInk">{activeSeat.shift.timeRange}</p>
              <p className="text-[10px] font-mono text-classroom-sageInk pt-1">
                Allotted by Chapter One desk
              </p>
            </div>
          ) : (
            <div className="text-xs space-y-2 text-classroom-sageInk">
              <p>
                No seat assigned yet. Chapter One assigns desks directly after campus inquiry.
              </p>
              <Link href="/inquiry" className="text-classroom-forest hover:underline inline-block font-bold">
                Inquire via WhatsApp →
              </Link>
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-2.5">
          <GraduationCap className="w-5 h-5 text-rose-400" />
          <h2 className="font-serif text-lg font-bold text-classroom-forestDark">Coaching Batches</h2>
          {data.enrollments.length > 0 ? (
            <div className="text-xs space-y-1.5 text-classroom-bodyInk">
              {data.enrollments.map((en) => (
                <p key={en.id} className="font-semibold line-clamp-1 text-emerald-700">
                  • {en.batch.title}
                </p>
              ))}
              <Link href="/coaching" className="text-[11px] text-classroom-forest font-bold hover:underline block pt-1">
                Watch Protected Lectures →
              </Link>
            </div>
          ) : (
            <Link href="/coaching" className="text-xs text-classroom-forest font-bold hover:underline block">
              Explore Coaching Batches →
            </Link>
          )}
        </div>
      </div>

      {/* Support & Desk Request */}
      <div className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-5">
        <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-classroom-forest" />
          <span>Desk & Technical Support Helpdesk</span>
        </h3>

        <form onSubmit={handleSubmitTicket} className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <select
            value={ticketCategory}
            onChange={(e) => setTicketCategory(e.target.value as typeof ticketCategory)}
            className="md:col-span-3 px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
          >
            <option value="STUDY_DESK">Study Desk / Locker</option>
            <option value="COACHING_DRM">Coaching Video Help</option>
            <option value="NOTES_ACCESS">Notes & PDF Access</option>
            <option value="GENERAL">General Request</option>
          </select>

          <input
            type="text"
            required
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
            placeholder="Subject..."
            className="md:col-span-3 px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
          />

          <input
            type="text"
            required
            value={ticketDetails}
            onChange={(e) => setTicketDetails(e.target.value)}
            placeholder="Short details..."
            className="md:col-span-4 px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
          />

          <button
            type="submit"
            className="md:col-span-2 py-2.5 px-4 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </form>

        {data.tickets.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            {data.tickets.map((t) => (
              <div
                key={t.id}
                className="p-3 rounded-lg bg-classroom-cream border border-classroom-birchBorder space-y-1"
              >
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-brass-700 font-bold">{t.category}</span>
                  <span className="text-emerald-700 font-bold">{t.status}</span>
                </div>
                <p className="font-bold text-classroom-forestDark">{t.subject}</p>
                <p className="text-classroom-sageInk text-[11px]">{t.details}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
