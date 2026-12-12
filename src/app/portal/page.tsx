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
      <div className="max-w-7xl mx-auto px-4 py-12 text-xs text-slate-400">
        Loading your Chapter One portal...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-slate-300">Please sign in to access your portal.</p>
        <Link
          href="/login?next=/portal"
          className="inline-block px-5 py-2.5 rounded-xl bg-brass-500 text-oxford-950 font-bold text-xs uppercase"
        >
          Sign In →
        </Link>
      </div>
    );
  }

  const activeSeat = data.seatBookings.find((b) => b.status === "ACTIVE");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oxford-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/50 text-[10px] font-mono text-emerald-300 uppercase">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Member Portal • {data.user.role}</span>
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-2">
            Welcome, {data.user.name}
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            {data.user.phone || data.user.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/inquiry"
            className="px-3.5 py-2 rounded-lg bg-oxford-900 border border-oxford-700 text-xs font-semibold text-slate-200 hover:border-brass-400"
          >
            WhatsApp Inquiry
          </Link>
          <Link
            href="/coaching"
            className="px-3.5 py-2 rounded-lg bg-brass-500 text-oxford-950 text-xs font-bold uppercase"
          >
            Coaching Vault
          </Link>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Single-Frame Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-oxford-900 border border-brass-400/30 flex flex-col items-center justify-center text-center space-y-3">
          <div className="p-3 rounded-xl bg-white text-slate-950">
            <QrCode className="w-24 h-24" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold text-brass-300">
              {activeSeat?.qrTokenSecret || `CH1-${data.user.id.slice(-6).toUpperCase()}`}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Reading Sanctuary Turnstile Pass
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Armchair className="w-5 h-5 text-brass-400" />
            <span className="text-[10px] font-mono uppercase text-slate-400">
              View-Only Assignment
            </span>
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-100">Study Desk</h2>
          {activeSeat ? (
            <div className="text-xs space-y-1 text-slate-300">
              <p className="font-mono font-bold text-emerald-400 text-base">
                Assigned Desk #{activeSeat.seat.seatNumber}
              </p>
              <p>{activeSeat.shift.name}</p>
              <p className="text-[11px] text-slate-400">{activeSeat.shift.timeRange}</p>
              <p className="text-[10px] font-mono text-slate-500 pt-1">
                Allotted by Chapter One desk
              </p>
            </div>
          ) : (
            <div className="text-xs space-y-2 text-slate-400">
              <p>
                No seat assigned yet. Chapter One assigns desks directly after campus inquiry.
              </p>
              <Link href="/inquiry" className="text-brass-400 hover:underline inline-block font-semibold">
                Inquire via WhatsApp →
              </Link>
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2.5">
          <GraduationCap className="w-5 h-5 text-rose-400" />
          <h2 className="font-serif text-lg font-bold text-slate-100">Coaching Batches</h2>
          {data.enrollments.length > 0 ? (
            <div className="text-xs space-y-1.5 text-slate-300">
              {data.enrollments.map((en) => (
                <p key={en.id} className="font-medium line-clamp-1 text-emerald-300">
                  • {en.batch.title}
                </p>
              ))}
              <Link href="/coaching" className="text-[11px] text-brass-400 hover:underline block pt-1">
                Watch Protected Lectures →
              </Link>
            </div>
          ) : (
            <Link href="/coaching" className="text-xs text-brass-400 hover:underline block">
              Explore Coaching Batches →
            </Link>
          )}
        </div>
      </div>

      {/* Support & Desk Request */}
      <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-5">
        <h3 className="font-serif text-lg font-bold text-slate-100 flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-brass-400" />
          <span>Desk & Technical Support Helpdesk</span>
        </h3>

        <form onSubmit={handleSubmitTicket} className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <select
            value={ticketCategory}
            onChange={(e) => setTicketCategory(e.target.value as typeof ticketCategory)}
            className="md:col-span-3 px-3 py-2.5 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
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
            className="md:col-span-3 px-3 py-2.5 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
          />

          <input
            type="text"
            required
            value={ticketDetails}
            onChange={(e) => setTicketDetails(e.target.value)}
            placeholder="Short details..."
            className="md:col-span-4 px-3 py-2.5 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
          />

          <button
            type="submit"
            className="md:col-span-2 py-2.5 px-4 rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold uppercase flex items-center justify-center gap-1.5"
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
                className="p-3 rounded-lg bg-oxford-950 border border-oxford-800 space-y-1"
              >
                <div className="flex justify-between font-mono text-[10px]">
                  <span className="text-brass-300">{t.category}</span>
                  <span className="text-emerald-400">{t.status}</span>
                </div>
                <p className="font-semibold text-slate-100">{t.subject}</p>
                <p className="text-slate-400 text-[11px]">{t.details}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
