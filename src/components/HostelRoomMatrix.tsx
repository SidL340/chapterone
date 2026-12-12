"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { HostelBed } from "@/lib/types";
import {
  Building2,
  Bed,
  Wind,
  CheckCircle2,
  QrCode,
  UtensilsCrossed,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function HostelRoomMatrix() {
  const [beds, setBeds] = useState<HostelBed[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFloor, setSelectedFloor] = useState<number | "ALL">("ALL");
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>("ALL");
  const [acOnly, setAcOnly] = useState(false);
  const [selectedBed, setSelectedBed] = useState<HostelBed | null>(null);
  const [courseLabel, setCourseLabel] = useState("Lok Sewa / CEE Preparation");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [activeTab, setActiveTab] = useState<"BEDS" | "MESS" | "GATE_PASS">("BEDS");

  const loadBeds = useCallback(async () => {
    try {
      const res = await fetch("/api/hostel/beds");
      const data = await res.json();
      if (Array.isArray(data.beds)) setBeds(data.beds);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBeds();
  }, [loadBeds]);

  const filteredBeds = beds.filter((bed) => {
    if (selectedFloor !== "ALL" && bed.floor !== selectedFloor) return false;
    if (roomTypeFilter !== "ALL" && bed.roomType !== roomTypeFilter) return false;
    if (acOnly && !bed.hasAC) return false;
    return true;
  });

  const handleConfirmBed = async () => {
    if (!selectedBed) return;
    setBookingError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/hostel/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bedId: selectedBed.id, courseLabel }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Unable to complete bed allotment.");
        return;
      }
      setBookingConfirmed(true);
      await loadBeds();
      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#D4A373", "#10B981", "#3B82F6"],
        });
      } catch {}
    } catch {
      setBookingError("Network error while booking bed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center justify-between border-b border-oxford-800 pb-3 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("BEDS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "BEDS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Bed className="w-4 h-4" />
            <span>Live Room & Bed Inventory</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MESS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "MESS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Mess & Dietary Menu</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("GATE_PASS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "GATE_PASS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Curfew & Gate Pass</span>
          </button>
        </div>

        <div className="text-xs font-mono text-emerald-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Biometric Curfew Active (10:00 PM NST)</span>
        </div>
      </div>

      {activeTab === "BEDS" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-oxford-900/80 border border-oxford-800">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-300">Filter By:</span>
              <select
                value={selectedFloor}
                onChange={(e) =>
                  setSelectedFloor(e.target.value === "ALL" ? "ALL" : Number(e.target.value))
                }
                className="px-3 py-1.5 text-xs rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200"
              >
                <option value="ALL">All Floors</option>
                <option value={1}>Floor 1 (Deluxe)</option>
                <option value={2}>Floor 2 (Standard)</option>
              </select>

              <select
                value={roomTypeFilter}
                onChange={(e) => setRoomTypeFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200"
              >
                <option value="ALL">All Room Types</option>
                <option value="SINGLE_DELUXE">Single Deluxe Suite</option>
                <option value="DOUBLE_SHARING">Double Sharing</option>
                <option value="TRIPLE_SHARING">Triple Sharing</option>
              </select>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer ml-2">
                <input
                  type="checkbox"
                  checked={acOnly}
                  onChange={(e) => setAcOnly(e.target.checked)}
                />
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-sky-400" />
                  AC Suites Only
                </span>
              </label>
            </div>

            <div className="text-xs font-mono text-slate-400">
              {loading ? "Loading..." : `${filteredBeds.length} Beds Listed`}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredBeds.map((bed) => {
                const isSelected = selectedBed?.id === bed.id;
                return (
                  <div
                    key={bed.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isSelected
                        ? "bg-oxford-900 border-brass-400 shadow-xl"
                        : bed.isOccupied
                        ? "bg-oxford-950/60 border-oxford-900 opacity-75"
                        : "bg-oxford-900/60 border-oxford-800 hover:border-oxford-700"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif text-lg font-bold text-slate-100">
                            Room {bed.roomNumber}
                          </h4>
                          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-oxford-800 text-brass-300">
                            {bed.bedLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 capitalize">
                          Floor {bed.floor} • {bed.roomType.replace("_", " ").toLowerCase()}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded ${
                          bed.isOccupied
                            ? "bg-rose-950/60 text-rose-400 border border-rose-800/40"
                            : "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40"
                        }`}
                      >
                        {bed.isOccupied ? "Occupied" : "Available"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] mb-4">
                      {bed.hasAC && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-sky-950/40 text-sky-300 border border-sky-800/30">
                          <Wind className="w-3 h-3" />
                          Split AC
                        </span>
                      )}
                      {bed.hasAttachedWashroom && (
                        <span className="px-2 py-0.5 rounded bg-oxford-950 text-slate-300 border border-oxford-800">
                          Attached Bath
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-oxford-950 text-slate-300 border border-oxford-800">
                        3 Daily Meals Included
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-oxford-800/70">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase">All-Inclusive Rent</p>
                        <p className="text-base font-mono font-bold text-slate-100">
                          Rs. {bed.monthlyRent.toLocaleString()}
                          <span className="text-xs font-normal text-slate-400">/mo</span>
                        </p>
                      </div>

                      {bed.isOccupied ? (
                        <span className="text-[11px] text-slate-500">
                          {bed.currentTenant?.name || "Allotted"}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBed(bed);
                            setBookingConfirmed(false);
                            setBookingError(null);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                            isSelected
                              ? "bg-brass-500 text-oxford-950"
                              : "bg-oxford-800 hover:bg-brass-500 hover:text-oxford-950 text-slate-200 border border-oxford-700"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select Bed"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-6">
              <div className="border-b border-oxford-800 pb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
                  Hostel Allotment Desk
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-100 mt-1">
                  {selectedBed
                    ? `Room ${selectedBed.roomNumber} • ${selectedBed.bedLabel}`
                    : "Choose an Available Bed"}
                </h3>
              </div>

              {bookingError && (
                <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                  {bookingError.toLowerCase().includes("sign in") && (
                    <Link
                      href="/login?next=/hostel"
                      className="inline-block px-3 py-1.5 rounded-lg bg-brass-500 text-oxford-950 font-bold uppercase text-[11px]"
                    >
                      Sign In First →
                    </Link>
                  )}
                </div>
              )}

              {bookingConfirmed ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs space-y-3 text-center">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
                  <p className="font-bold text-sm">Hostel Bed Allotted!</p>
                  <p className="text-[11px] text-slate-300">
                    Your onboarding invoice has been generated in your Member Portal.
                  </p>
                  <Link
                    href="/portal"
                    className="inline-block w-full py-2.5 rounded-lg bg-brass-500 text-oxford-950 font-bold uppercase tracking-wider"
                  >
                    View Hostel Pass in Portal →
                  </Link>
                </div>
              ) : selectedBed ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="font-mono font-semibold text-slate-100">
                        Rs. {selectedBed.monthlyRent.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Refundable Deposit:</span>
                      <span className="font-mono text-slate-200">
                        Rs. {selectedBed.depositAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="block text-slate-400 mb-1">Course / Target Exam</label>
                    <input
                      type="text"
                      value={courseLabel}
                      onChange={(e) => setCourseLabel(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-100"
                    />
                  </div>

                  <div className="pt-2 border-t border-oxford-800 flex justify-between text-sm font-bold text-slate-100">
                    <span>Onboarding Total</span>
                    <span className="font-mono text-brass-300">
                      Rs. {(selectedBed.monthlyRent + selectedBed.depositAmount).toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmBed}
                    disabled={submitting}
                    className="w-full py-3 px-4 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? "Allocating..." : "Confirm Bed Allotment"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 text-slate-400">
                  <Building2 className="w-10 h-10 mx-auto text-oxford-700" />
                  <p className="text-xs">
                    Select any green available bed to inspect rent, deposit, and complete allotment.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "MESS" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
            <span className="font-mono uppercase font-bold text-brass-400">
              Morning Breakfast (7:00 – 9:00 AM)
            </span>
            <h4 className="font-semibold text-sm text-slate-100">
              Puri Tarkari / Aloo Paratha, Chana & Hot Milk Tea
            </h4>
            <p className="text-slate-400">Prepared fresh in clean stainless kitchen.</p>
          </div>
          <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
            <span className="font-mono uppercase font-bold text-emerald-400">
              Nepali Dal Bhat Lunch (11:30 AM – 2:00 PM)
            </span>
            <h4 className="font-semibold text-sm text-slate-100">
              Steamed Rice, Rahar Dal, Tarkari, Saag & Achar
            </h4>
            <p className="text-slate-400">Unlimited servings + curd on alternate days.</p>
          </div>
          <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
            <span className="font-mono uppercase font-bold text-sky-400">
              Dinner (7:30 – 9:30 PM)
            </span>
            <h4 className="font-semibold text-sm text-slate-100">
              Roti / Rice, Paneer / Chicken Curry (Wed & Sat) & Dal
            </h4>
            <p className="text-slate-400">Nutritious dinner suited for late-night study.</p>
          </div>
        </div>
      )}

      {activeTab === "GATE_PASS" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-serif text-xl font-bold text-slate-100">
              Biometric Curfew & Student Portal Gate Pass
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Residents generate evening outing passes and request room maintenance directly inside their authenticated Member Portal, with parent notification alerts.
            </p>
          </div>
          <Link
            href="/portal"
            className="px-5 py-3 rounded-xl bg-brass-500 text-oxford-950 font-bold text-xs uppercase tracking-wider shrink-0"
          >
            Open Portal Gate Pass →
          </Link>
        </div>
      )}
    </div>
  );
}
