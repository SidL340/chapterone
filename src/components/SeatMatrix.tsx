"use client";

import { useState } from "react";
import { 
  StudyShift, 
  StudySeat, 
  ShiftType, 
  SeatTier 
} from "@/lib/types";
import { STUDY_SHIFTS, MOCK_STUDY_SEATS } from "@/lib/mock-data";
import { 
  Armchair, 
  Zap, 
  Lock, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  ChevronRight, 
  Coffee, 
  Sparkles 
} from "lucide-react";
import confetti from "canvas-confetti";

export default function SeatMatrix() {
  const [selectedShift, setSelectedShift] = useState<ShiftType>("MORNING");
  const [selectedSeat, setSelectedSeat] = useState<StudySeat | null>(null);
  const [addLocker, setAddLocker] = useState(true);
  const [addBeverage, setAddBeverage] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const activeShiftData = STUDY_SHIFTS.find((s) => s.id === selectedShift)!;

  const handleSeatClick = (seat: StudySeat) => {
    const status = seat.statusByShift[selectedShift];
    if (status === "RESERVED" || status === "MAINTENANCE") return;
    
    setSelectedSeat(seat);
    setBookingSuccess(false);
  };

  const handleCheckout = () => {
    setBookingSuccess(true);
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#D4A373", "#B8863B", "#38BDF8", "#10B981"],
      });
    } catch (e) {
      // safe fallback
    }
  };

  const calculateTotal = () => {
    let total = activeShiftData.monthlyPrice;
    if (selectedSeat?.tier === "WINDOW_VIEW") total += 200;
    if (selectedSeat?.tier === "LOCKER_ATTACHED") total += 300;
    if (addLocker && selectedSeat?.tier !== "LOCKER_ATTACHED") total += 299;
    if (addBeverage) total += 199;
    return total;
  };

  // Group seats by row
  const rows = ["A", "B", "C", "D", "E", "F"];

  return (
    <div className="w-full space-y-8">
      {/* Shift Selector Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-2 rounded-xl bg-oxford-900/90 border border-oxford-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 flex-1">
          {STUDY_SHIFTS.map((shift) => {
            const isSelected = selectedShift === shift.id;
            return (
              <button
                key={shift.id}
                onClick={() => {
                  setSelectedShift(shift.id);
                  setSelectedSeat(null);
                  setBookingSuccess(false);
                }}
                className={`p-3 rounded-lg text-left transition-all relative ${
                  isSelected
                    ? "bg-oxford-800 border border-brass-400/50 shadow-md shadow-brass-500/10"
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
                    ₹{shift.monthlyPrice}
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
      </div>

      {/* Main Floor Plan & Seat Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Interactive Matrix (Left 8 Cols) */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-oxford-900/70 border border-oxford-800 shadow-xl space-y-6">
          {/* Header & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-oxford-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                <h3 className="font-serif text-lg font-bold text-slate-100">
                  Floor 1: Main Reading Sanctuary
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Soundproof acoustical panels • Ergonomic posture seating • Ultra-low glare lamps
              </p>
            </div>

            {/* Seat Status Legend */}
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
                <span className="text-brass-300 font-semibold">Your Selection</span>
              </div>
            </div>
          </div>

          {/* Turnstile / Entry indicator */}
          <div className="w-full py-1.5 px-4 rounded-md bg-oxford-950/80 border border-dashed border-oxford-700 text-center text-xs text-slate-400 font-mono flex items-center justify-center gap-2">
            <span>◄ RFID Turnstile Access Gate & Locker Pods (Entrance) ►</span>
          </div>

          {/* Desk Matrix Map */}
          <div className="space-y-3">
            {rows.map((row) => {
              const rowSeats = MOCK_STUDY_SEATS.filter((s) => s.row === row);

              return (
                <div key={row} className="flex items-center gap-3">
                  {/* Row Label */}
                  <span className="w-6 text-center font-mono text-xs font-bold text-slate-400">
                    {row}
                  </span>

                  {/* Seat Grid with Center Aisle */}
                  <div className="grid grid-cols-8 gap-2 sm:gap-2.5 flex-1">
                    {rowSeats.map((seat, idx) => {
                      const status = seat.statusByShift[selectedShift];
                      const isOccupied = status === "RESERVED";
                      const isSelected = selectedSeat?.id === seat.id;
                      const hasLocker = seat.tier === "LOCKER_ATTACHED";
                      const isWindow = seat.tier === "WINDOW_VIEW";

                      return (
                        <div
                          key={seat.id}
                          className={`${idx === 3 ? "mr-3 sm:mr-6" : ""}`}
                        >
                          <button
                            onClick={() => handleSeatClick(seat)}
                            disabled={isOccupied}
                            className={`w-full aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-mono font-bold transition-all relative group ${
                              isSelected
                                ? "bg-brass-500 text-oxford-950 border-2 border-brass-200 shadow-lg shadow-brass-500/30 scale-105 z-10"
                                : isOccupied
                                ? "bg-rose-950/30 border border-rose-900/40 text-rose-500 cursor-not-allowed opacity-60"
                                : "bg-oxford-950/90 hover:bg-oxford-800 border border-emerald-500/30 hover:border-emerald-400 text-slate-200 hover:scale-105 shadow-sm"
                            }`}
                          >
                            <span>{seat.seatNumber}</span>

                            {/* Micro Indicator icons */}
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {hasLocker && (
                                <Lock
                                  className={`w-2.5 h-2.5 ${
                                    isSelected ? "text-oxford-950" : "text-amber-400"
                                  }`}
                                />
                              )}
                              {isWindow && (
                                <span
                                  className={`text-[8px] ${
                                    isSelected ? "text-oxford-950" : "text-sky-400"
                                  }`}
                                >
                                  🪟
                                </span>
                              )}
                            </div>

                            {/* Hover tooltip */}
                            <span className="absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block px-2 py-0.5 rounded bg-oxford-800 border border-oxford-700 text-[10px] text-slate-200 whitespace-nowrap z-20 pointer-events-none shadow-lg">
                              {isOccupied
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

          {/* Bottom Floor Amenities bar */}
          <div className="pt-4 border-t border-oxford-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
            <span className="flex items-center gap-1 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Dedicated 230V Universal Sockets at Every Desk
            </span>
            <span className="flex items-center gap-1 text-slate-300">
              <Armchair className="w-3.5 h-3.5 text-sky-400" />
              High-Back Mesh Lumbar Support Chairs
            </span>
          </div>
        </div>

        {/* Booking & Checkout Drawer (Right 4 Cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-6">
          <div className="border-b border-oxford-800 pb-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
              Allotment Summary
            </span>
            <h3 className="font-serif text-xl font-bold text-slate-100 mt-1">
              {selectedSeat ? `Reserved Desk #${selectedSeat.seatNumber}` : "Select a Desk from Map"}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Active Shift: <strong className="text-slate-200">{activeShiftData.name}</strong> ({activeShiftData.timeRange})
            </p>
          </div>

          {selectedSeat ? (
            <div className="space-y-5">
              {/* Desk Tier Card */}
              <div className="p-3.5 rounded-xl bg-oxford-950 border border-oxford-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Desk Category:</span>
                  <span className="font-semibold text-brass-300 capitalize">
                    {selectedSeat.tier.replace("_", " ")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Location:</span>
                  <span className="font-semibold text-slate-200">
                    Row {selectedSeat.row}, Column {selectedSeat.col}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Shift Base Rate:</span>
                  <span className="font-mono font-semibold text-slate-100">
                    ₹{activeShiftData.monthlyPrice}/mo
                  </span>
                </div>
              </div>

              {/* Add-ons Configuration */}
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-300">
                  Optional Sanctuary Add-Ons:
                </label>

                {selectedSeat.tier !== "LOCKER_ATTACHED" && (
                  <label className="flex items-center justify-between p-3 rounded-lg bg-oxford-950/60 border border-oxford-800 hover:border-oxford-700 cursor-pointer text-xs">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={addLocker}
                        onChange={(e) => setAddLocker(e.target.checked)}
                        className="rounded border-oxford-700 text-brass-500 focus:ring-brass-400"
                      />
                      <span>Personal Keypad Locker</span>
                    </div>
                    <span className="font-mono text-slate-300">+₹299/mo</span>
                  </label>
                )}

                <label className="flex items-center justify-between p-3 rounded-lg bg-oxford-950/60 border border-oxford-800 hover:border-oxford-700 cursor-pointer text-xs">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={addBeverage}
                      onChange={(e) => setAddBeverage(e.target.checked)}
                      className="rounded border-oxford-700 text-brass-500 focus:ring-brass-400"
                    />
                    <span>Unlimited Green Tea & Filter Coffee</span>
                  </div>
                  <span className="font-mono text-slate-300">+₹199/mo</span>
                </label>
              </div>

              {/* Price Calculation Breakdown */}
              <div className="pt-3 border-t border-oxford-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Shift Subscription</span>
                  <span>₹{activeShiftData.monthlyPrice}</span>
                </div>
                {addLocker && selectedSeat.tier !== "LOCKER_ATTACHED" && (
                  <div className="flex justify-between text-slate-400">
                    <span>Keypad Locker Add-on</span>
                    <span>₹299</span>
                  </div>
                )}
                {addBeverage && (
                  <div className="flex justify-between text-slate-400">
                    <span>Beverage Pantry Pass</span>
                    <span>₹199</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-slate-100 pt-2 border-t border-oxford-800">
                  <span>Total Monthly Investment</span>
                  <span className="font-mono text-brass-300">₹{calculateTotal()}</span>
                </div>
              </div>

              {/* Action Button */}
              {bookingSuccess ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs space-y-2 text-center animate-in zoom-in-95">
                  <div className="w-8 h-8 mx-auto rounded-full bg-emerald-800/80 flex items-center justify-center text-emerald-200">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="font-bold text-sm">Desk #{selectedSeat.seatNumber} Allotted!</p>
                  <p className="text-[11px] text-emerald-400/90 leading-tight">
                    Your smart QR turnstile pass has been activated and dispatched to your WhatsApp.
                  </p>
                </div>
              ) : (
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 px-4 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-brass-500/20 flex items-center justify-center gap-2 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Confirm & Lock Desk #{selectedSeat.seatNumber}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="py-12 text-center space-y-3 text-slate-400">
              <Armchair className="w-10 h-10 mx-auto text-oxford-700" />
              <p className="text-xs">
                Click any available green desk on the interactive floor map to view pricing and allocate your shift.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
