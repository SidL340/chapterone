"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ShiftType, SeatStatus, SeatTier } from "@/lib/types";
import {
  Armchair,
  Zap,
  Lock,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  QrCode,
} from "lucide-react";
import confetti from "canvas-confetti";

interface ApiShift {
  id: string;
  code: ShiftType;
  name: string;
  timeRange: string;
  monthlyPrice: number;
  badgeText: string;
  description: string;
}

interface ApiSeat {
  id: string;
  seatNumber: string;
  row: string;
  col: number;
  tier: SeatTier;
  floor: number;
  hasPowerSocket: boolean;
  hasReadingLamp: boolean;
  hasErgoChair: boolean;
  statusByShift: Record<ShiftType, SeatStatus>;
}

export default function SeatMatrix() {
  const [shifts, setShifts] = useState<ApiShift[]>([]);
  const [seats, setSeats] = useState<ApiSeat[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedShift, setSelectedShift] = useState<ShiftType>("MORNING");
  const [selectedSeat, setSelectedSeat] = useState<ApiSeat | null>(null);
  const [addLocker, setAddLocker] = useState(true);
  const [addBeverage, setAddBeverage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<{
    seatNumber: string;
    qrTokenSecret: string;
    invoiceNumber: string;
  } | null>(null);

  const loadSeats = useCallback(async () => {
    try {
      const res = await fetch("/api/study/seats");
      const data = await res.json();
      if (Array.isArray(data.shifts)) setShifts(data.shifts);
      if (Array.isArray(data.seats)) setSeats(data.seats);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSeats();
  }, [loadSeats]);

  const activeShiftData = shifts.find((s) => s.code === selectedShift) || shifts[0];

  const handleSeatClick = (seat: ApiSeat) => {
    const status = seat.statusByShift[selectedShift];
    if (status === "RESERVED" || status === "MAINTENANCE") return;
    setSelectedSeat(seat);
    setBookingError(null);
    setBookingResult(null);
  };

  const calculateTotal = () => {
    if (!activeShiftData) return 0;
    let total = activeShiftData.monthlyPrice;
    if (selectedSeat?.tier === "WINDOW_VIEW") total += 250;
    if (selectedSeat?.tier === "LOCKER_ATTACHED") total += 350;
    if (addLocker && selectedSeat?.tier !== "LOCKER_ATTACHED") total += 350;
    if (addBeverage) total += 250;
    return total;
  };

  const handleCheckout = async () => {
    if (!selectedSeat) return;
    setBookingError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/study/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seatId: selectedSeat.id,
          shiftCode: selectedShift,
          addLocker,
          addBeverage,
          months: 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Unable to reserve desk.");
        return;
      }

      setBookingResult({
        seatNumber: data.seatNumber,
        qrTokenSecret: data.booking?.qrTokenSecret || "CH1-PASS",
        invoiceNumber: data.invoice?.invoiceNumber || "",
      });
      await loadSeats();
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#D4A373", "#B8863B", "#10B981"],
        });
      } catch {}
    } catch {
      setBookingError("Network error while booking seat.");
    } finally {
      setSubmitting(false);
    }
  };

  const rows = Array.from(new Set(seats.map((s) => s.row))).sort();

  return (
    <div className="w-full space-y-8">
      {/* Shift Selector */}
      <div className="p-2 rounded-xl bg-oxford-900/90 border border-oxford-800">
        {loading ? (
          <div className="p-4 text-xs text-slate-400">Loading real-time shift availability...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
            {shifts.map((shift) => {
              const isSelected = selectedShift === shift.code;
              return (
                <button
                  key={shift.id}
                  type="button"
                  onClick={() => {
                    setSelectedShift(shift.code);
                    setSelectedSeat(null);
                    setBookingResult(null);
                    setBookingError(null);
                  }}
                  className={`p-3 rounded-lg text-left transition-all ${
                    isSelected
                      ? "bg-oxford-800 border border-brass-400/50 shadow-md"
                      : "bg-oxford-950/60 border border-oxford-800/60 hover:border-oxford-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                        isSelected
                          ? "bg-brass-500/20 text-brass-300 border border-brass-500/30"
                          : "bg-oxford-900 text-slate-400"
                      }`}
                    >
                      {shift.badgeText}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-100">
                      Rs. {shift.monthlyPrice.toLocaleString()}
                      <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-100">{shift.name}</h4>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-brass-400" />
                    <span>{shift.timeRange}</span>
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Matrix & Checkout Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 p-6 rounded-2xl bg-oxford-900/70 border border-oxford-800 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-oxford-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                <h3 className="font-serif text-lg font-bold text-slate-100">
                  Floor 1: Main Reading Sanctuary (Live DB)
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Acoustic isolation • Ergonomic seating • Individual LED lamps & backup power
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-oxford-800 border border-emerald-500/50" />
                <span className="text-slate-300">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-rose-950/60 border border-rose-800 text-rose-400 flex items-center justify-center text-[9px]">
                  ✕
                </span>
                <span className="text-slate-400">Reserved</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-brass-500 border border-brass-300" />
                <span className="text-brass-300 font-semibold">Selected</span>
              </div>
            </div>
          </div>

          <div className="w-full py-1.5 px-4 rounded-md bg-oxford-950/80 border border-dashed border-oxford-700 text-center text-xs text-slate-400 font-mono">
            ◄ RFID Turnstile Access Gate & Locker Pods (Entrance) ►
          </div>

          <div className="space-y-3">
            {rows.map((row) => {
              const rowSeats = seats.filter((s) => s.row === row);
              return (
                <div key={row} className="flex items-center gap-3">
                  <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">
                    {row}
                  </span>
                  <div className="grid grid-cols-8 gap-2 sm:gap-2.5 flex-1">
                    {rowSeats.map((seat, idx) => {
                      const status = seat.statusByShift[selectedShift];
                      const isBlocked = status === "RESERVED" || status === "MAINTENANCE";
                      const isSelected = selectedSeat?.id === seat.id;

                      return (
                        <div key={seat.id} className={idx === 3 ? "mr-3 sm:mr-6" : ""}>
                          <button
                            type="button"
                            onClick={() => handleSeatClick(seat)}
                            disabled={isBlocked}
                            className={`w-full aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-mono font-bold transition-all relative group ${
                              isSelected
                                ? "bg-brass-500 text-oxford-950 border-2 border-brass-200 shadow-lg scale-105 z-10"
                                : isBlocked
                                ? "bg-rose-950/30 border border-rose-900/40 text-rose-500 cursor-not-allowed opacity-60"
                                : "bg-oxford-950/90 hover:bg-oxford-800 border border-emerald-500/30 hover:border-emerald-400 text-slate-200 hover:scale-105"
                            }`}
                          >
                            <span>{seat.seatNumber}</span>
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {seat.tier === "LOCKER_ATTACHED" && (
                                <Lock
                                  className={`w-2.5 h-2.5 ${
                                    isSelected ? "text-oxford-950" : "text-amber-400"
                                  }`}
                                />
                              )}
                            </div>
                            <span className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block px-2 py-0.5 rounded bg-oxford-800 border border-oxford-700 text-[10px] text-slate-200 whitespace-nowrap z-20 pointer-events-none">
                              {status === "MAINTENANCE"
                                ? "Maintenance"
                                : status === "RESERVED"
                                ? "Occupied this shift"
                                : `Desk ${seat.seatNumber} • ${seat.tier.replace("_", " ")}`}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-oxford-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
            <span className="flex items-center gap-1 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Individual 230V Sockets & Inverter Backup
            </span>
            <span className="flex items-center gap-1 text-slate-300">
              <Armchair className="w-3.5 h-3.5 text-sky-400" />
              High-Back Lumbar Support Seating
            </span>
          </div>
        </div>

        {/* Booking Checkout Drawer */}
        <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-6">
          <div className="border-b border-oxford-800 pb-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
              Atomic Seat Allotment
            </span>
            <h3 className="font-serif text-xl font-bold text-slate-100 mt-1">
              {selectedSeat ? `Desk #${selectedSeat.seatNumber}` : "Select a Desk"}
            </h3>
            {activeShiftData && (
              <p className="text-xs text-slate-400 mt-1">
                Shift: <strong className="text-slate-200">{activeShiftData.name}</strong> ({activeShiftData.timeRange})
              </p>
            )}
          </div>

          {bookingError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs space-y-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{bookingError}</span>
              </div>
              {bookingError.toLowerCase().includes("sign in") && (
                <Link
                  href="/login?next=/study-space"
                  className="inline-block px-3 py-1.5 rounded-lg bg-brass-500 text-oxford-950 font-bold uppercase text-[11px]"
                >
                  Sign In via OTP / Google →
                </Link>
              )}
            </div>
          )}

          {bookingResult ? (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs space-y-3 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
              <p className="font-bold text-sm">Desk #{bookingResult.seatNumber} Reserved!</p>
              <div className="p-2.5 rounded bg-oxford-950 border border-emerald-800/50 font-mono text-[11px] flex items-center justify-center gap-2">
                <QrCode className="w-4 h-4 text-brass-400" />
                <span>{bookingResult.qrTokenSecret}</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Invoice <strong>{bookingResult.invoiceNumber}</strong> generated in your portal.
              </p>
              <Link
                href="/portal"
                className="inline-block w-full py-2.5 rounded-lg bg-brass-500 text-oxford-950 font-bold uppercase tracking-wider"
              >
                Open My Student Portal →
              </Link>
            </div>
          ) : selectedSeat && activeShiftData ? (
            <div className="space-y-5">
              <div className="p-3.5 rounded-xl bg-oxford-950 border border-oxford-800 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Desk Category:</span>
                  <span className="font-semibold text-brass-300">
                    {selectedSeat.tier.replace("_", " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Location:</span>
                  <span className="font-semibold text-slate-200">
                    Row {selectedSeat.row}, Col {selectedSeat.col}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Shift Fee:</span>
                  <span className="font-mono font-semibold text-slate-100">
                    Rs. {activeShiftData.monthlyPrice.toLocaleString()}/mo
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {selectedSeat.tier !== "LOCKER_ATTACHED" && (
                  <label className="flex items-center justify-between p-3 rounded-lg bg-oxford-950/60 border border-oxford-800 cursor-pointer">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={addLocker}
                        onChange={(e) => setAddLocker(e.target.checked)}
                      />
                      <span>Personal Keypad Locker</span>
                    </span>
                    <span className="font-mono text-slate-300">+Rs. 350</span>
                  </label>
                )}

                <label className="flex items-center justify-between p-3 rounded-lg bg-oxford-950/60 border border-oxford-800 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={addBeverage}
                      onChange={(e) => setAddBeverage(e.target.checked)}
                    />
                    <span>Unlimited Tea & Coffee Pass</span>
                  </span>
                  <span className="font-mono text-slate-300">+Rs. 250</span>
                </label>
              </div>

              <div className="pt-3 border-t border-oxford-800 flex justify-between text-sm font-bold text-slate-100">
                <span>Monthly Total (NPR)</span>
                <span className="font-mono text-brass-300">
                  Rs. {calculateTotal().toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {submitting
                    ? "Locking Seat..."
                    : `Confirm & Lock Desk #${selectedSeat.seatNumber}`}
                </span>
              </button>
            </div>
          ) : (
            <div className="py-12 text-center space-y-3 text-slate-400">
              <Armchair className="w-10 h-10 mx-auto text-oxford-700" />
              <p className="text-xs">
                Click any available green desk on the map to lock your seat for this shift.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
