"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  QrCode,
  Armchair,
  Building2,
  GraduationCap,
  Receipt,
  CheckCircle2,
  LifeBuoy,
  Send,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

interface PortalData {
  user: {
    id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    role: string;
    guardianPhone?: string | null;
    kycStatus: string;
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
  bedBookings: Array<{
    id: string;
    monthlyRent: number;
    courseLabel?: string | null;
    status: string;
    bed: {
      bedLabel: string;
      room: { roomNumber: string; floor: number; roomType: string };
    };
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
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    category: string;
    amountNpr: number;
    dueDate: string;
    paidAt?: string | null;
    paymentMethod?: string | null;
    status: string;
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
  const [paymentMethod, setPaymentMethod] = useState<"ESEWA" | "KHALTI" | "FONEPAY" | "BANK">("ESEWA");
  const [ticketCategory, setTicketCategory] = useState<
    "HOSTEL_MAINTENANCE" | "STUDY_DESK" | "COACHING_DRM" | "BILLING" | "GATE_PASS"
  >("GATE_PASS");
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

  const handlePayInvoice = async (invoiceId: string) => {
    const res = await fetch("/api/portal/invoices/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId, paymentMethod }),
    });
    if (res.ok) {
      setNotice(`Invoice settled via ${paymentMethod}!`);
      await loadPortal();
    }
  };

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
      setNotice("Support / Gate Pass ticket logged with campus staff!");
      await loadPortal();
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-xs text-slate-400">
        Loading your Chapter One sanctuary portal...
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
  const activeBed = data.bedBookings.find((b) => b.status === "ACTIVE");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oxford-800 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-700/50 text-[10px] font-mono text-emerald-300 uppercase">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Member Portal • {data.user.role}</span>
          </span>
          <h1 className="font-serif text-3xl font-bold text-slate-100 mt-2">
            Welcome, {data.user.name}
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            {data.user.phone || data.user.email} • KYC: {data.user.kycStatus}
            {data.user.guardianPhone ? ` • Guardian: ${data.user.guardianPhone}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/study-space"
            className="px-3.5 py-2 rounded-lg bg-oxford-900 border border-oxford-700 text-xs font-semibold text-slate-200 hover:border-brass-400"
          >
            + Book Study Desk
          </Link>
          <Link
            href="/coaching"
            className="px-3.5 py-2 rounded-lg bg-brass-500 text-oxford-950 text-xs font-bold uppercase"
          >
            Join Live Classes
          </Link>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Digital Turnstile Pass + Active Subscriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 p-6 rounded-2xl bg-oxford-900 border border-brass-400/30 flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 rounded-xl bg-white text-slate-950 shadow-inner">
            <QrCode className="w-28 h-28" />
          </div>
          <div>
            <p className="font-mono text-xs font-bold text-brass-300">
              {activeSeat?.qrTokenSecret || `CH1-MEMBER-${data.user.id.slice(-6).toUpperCase()}`}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Scan at Study Sanctuary Turnstile & Hostel Gate
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
            <Armchair className="w-5 h-5 text-brass-400" />
            <h3 className="font-serif text-base font-bold text-slate-100">Study Desk</h3>
            {activeSeat ? (
              <div className="text-xs space-y-1 text-slate-300">
                <p className="font-mono font-bold text-emerald-400">
                  Desk #{activeSeat.seat.seatNumber}
                </p>
                <p>{activeSeat.shift.name}</p>
                <p className="text-[11px] text-slate-400">{activeSeat.shift.timeRange}</p>
              </div>
            ) : (
              <Link href="/study-space" className="text-xs text-brass-400 hover:underline block">
                No active desk — Reserve now →
              </Link>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
            <Building2 className="w-5 h-5 text-sky-400" />
            <h3 className="font-serif text-base font-bold text-slate-100">Boys Hostel</h3>
            {activeBed ? (
              <div className="text-xs space-y-1 text-slate-300">
                <p className="font-mono font-bold text-sky-300">
                  Room {activeBed.bed.room.roomNumber} ({activeBed.bed.bedLabel})
                </p>
                <p className="capitalize">{activeBed.bed.room.roomType.replace("_", " ")}</p>
                <p className="text-[11px] font-mono text-slate-400">
                  Rs. {activeBed.monthlyRent.toLocaleString()}/mo
                </p>
              </div>
            ) : (
              <Link href="/hostel" className="text-xs text-brass-400 hover:underline block">
                Not enrolled — View beds →
              </Link>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
            <GraduationCap className="w-5 h-5 text-rose-400" />
            <h3 className="font-serif text-base font-bold text-slate-100">Coaching Batches</h3>
            {data.enrollments.length > 0 ? (
              <div className="text-xs space-y-1.5 text-slate-300">
                {data.enrollments.map((en) => (
                  <p key={en.id} className="font-medium line-clamp-1 text-emerald-300">
                    • {en.batch.title}
                  </p>
                ))}
                <Link href="/coaching" className="text-[11px] text-brass-400 hover:underline block">
                  Open Zoom & Vault →
                </Link>
              </div>
            ) : (
              <Link href="/coaching" className="text-xs text-brass-400 hover:underline block">
                No batches yet — Explore →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Invoices & Nepal Payment Settlement + Support Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-lg font-bold text-slate-100 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-brass-400" />
              <span>NPR Invoices & Receipts ({data.invoices.length})</span>
            </h3>

            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(
                  e.target.value as "ESEWA" | "KHALTI" | "FONEPAY" | "BANK"
                )
              }
              className="px-3 py-1.5 rounded-lg bg-oxford-950 border border-oxford-700 text-xs text-slate-200 font-mono"
            >
              <option value="ESEWA">Pay via eSewa</option>
              <option value="KHALTI">Pay via Khalti</option>
              <option value="FONEPAY">Pay via Fonepay QR</option>
              <option value="BANK">ConnectIPS / Bank Transfer</option>
            </select>
          </div>

          <div className="space-y-3 text-xs">
            {data.invoices.length === 0 ? (
              <p className="text-slate-400">No invoices issued yet.</p>
            ) : (
              data.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono font-bold text-slate-100">
                      {inv.invoiceNumber} • {inv.category}
                    </p>
                    <p className="text-slate-400 mt-0.5">
                      Amount: <strong className="text-brass-300">Rs. {inv.amountNpr.toLocaleString()}</strong> • Due:{" "}
                      {new Date(inv.dueDate).toLocaleDateString()}
                    </p>
                  </div>

                  {inv.status === "PAID" ? (
                    <span className="px-3 py-1 rounded-lg bg-emerald-950/70 border border-emerald-700/50 text-emerald-300 font-mono text-[11px] flex items-center gap-1 self-start sm:self-auto">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>PAID ({inv.paymentMethod})</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePayInvoice(inv.id)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider text-[11px] self-start sm:self-auto"
                    >
                      Settle via {paymentMethod}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Gate Pass & Support Tickets */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-5">
          <h3 className="font-serif text-lg font-bold text-slate-100 flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-brass-400" />
            <span>Gate Pass, Maintenance & Support Desk</span>
          </h3>

          <form onSubmit={handleSubmitTicket} className="space-y-3 text-xs">
            <select
              value={ticketCategory}
              onChange={(e) =>
                setTicketCategory(e.target.value as typeof ticketCategory)
              }
              className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
            >
              <option value="GATE_PASS">Hostel Outing / Gate Pass Request</option>
              <option value="HOSTEL_MAINTENANCE">Hostel Room / Wi-Fi Maintenance</option>
              <option value="STUDY_DESK">Study Desk / Locker Support</option>
              <option value="COACHING_DRM">Coaching / Video Playback Help</option>
              <option value="BILLING">Billing & Receipt Query</option>
            </select>

            <input
              type="text"
              required
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder="Subject (e.g. Evening Library Pass till 10:30 PM)"
              className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
            />

            <textarea
              rows={2}
              required
              value={ticketDetails}
              onChange={(e) => setTicketDetails(e.target.value)}
              placeholder="Describe request or room number..."
              className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Request</span>
            </button>
          </form>

          {data.tickets.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-oxford-800 max-h-52 overflow-y-auto text-xs">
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
    </div>
  );
}
