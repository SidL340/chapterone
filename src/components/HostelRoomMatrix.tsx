"use client";

import { useState } from "react";
import { HostelBed } from "@/lib/types";
import { MOCK_HOSTEL_BEDS } from "@/lib/mock-data";
import { 
  Building2, 
  Bed, 
  ShieldCheck, 
  Wind, 
  CheckCircle2, 
  User, 
  Clock, 
  QrCode, 
  UtensilsCrossed, 
  ChevronRight, 
  AlertCircle 
} from "lucide-react";
import confetti from "canvas-confetti";

export default function HostelRoomMatrix() {
  const [selectedFloor, setSelectedFloor] = useState<number | "ALL">("ALL");
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>("ALL");
  const [acOnly, setAcOnly] = useState(false);
  const [selectedBed, setSelectedBed] = useState<HostelBed | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [activeTab, setActiveTab] = useState<"BEDS" | "MESS" | "GATE_PASS">("BEDS");

  const filteredBeds = MOCK_HOSTEL_BEDS.filter((bed) => {
    if (selectedFloor !== "ALL" && bed.floor !== selectedFloor) return false;
    if (roomTypeFilter !== "ALL" && bed.roomType !== roomTypeFilter) return false;
    if (acOnly && !bed.hasAC) return false;
    return true;
  });

  const handleBedSelect = (bed: HostelBed) => {
    if (bed.isOccupied) return;
    setSelectedBed(bed);
    setBookingConfirmed(false);
  };

  const handleConfirmBed = () => {
    setBookingConfirmed(true);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#D4A373", "#10B981", "#3B82F6"],
      });
    } catch (e) {}
  };

  return (
    <div className="w-full space-y-8">
      {/* Module Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-oxford-800 pb-3 flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("BEDS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "BEDS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Bed className="w-4 h-4" />
            <span>Room & Bed Inventory</span>
          </button>

          <button
            onClick={() => setActiveTab("MESS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "MESS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Mess & Dietary Planner</span>
          </button>

          <button
            onClick={() => setActiveTab("GATE_PASS")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeTab === "GATE_PASS"
                ? "bg-oxford-800 border border-brass-400/50 text-brass-300 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Digital Gate Pass</span>
          </button>
        </div>

        <div className="text-xs font-mono text-emerald-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Biometric Curfew Active (10:30 PM)</span>
        </div>
      </div>

      {activeTab === "BEDS" && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-oxford-900/80 border border-oxford-800">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-300">Filter By:</span>
              
              {/* Floor */}
              <select
                value={selectedFloor}
                onChange={(e) => setSelectedFloor(e.target.value === "ALL" ? "ALL" : Number(e.target.value))}
                className="px-3 py-1.5 text-xs rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200 focus:outline-none focus:border-brass-400"
              >
                <option value="ALL">All Floors</option>
                <option value={1}>Floor 1 (Deluxe)</option>
                <option value={2}>Floor 2 (Standard)</option>
              </select>

              {/* Room Sharing Type */}
              <select
                value={roomTypeFilter}
                onChange={(e) => setRoomTypeFilter(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200 focus:outline-none focus:border-brass-400"
              >
                <option value="ALL">All Room Types</option>
                <option value="SINGLE_DELUXE">Single Deluxe Suite</option>
                <option value="DOUBLE_SHARING">Double Sharing</option>
                <option value="TRIPLE_SHARING">Triple Sharing</option>
              </select>

              {/* AC Toggle */}
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer ml-2">
                <input
                  type="checkbox"
                  checked={acOnly}
                  onChange={(e) => setAcOnly(e.target.checked)}
                  className="rounded border-oxford-700 text-brass-500 focus:ring-brass-400"
                />
                <span className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-sky-400" />
                  Air Conditioned Only
                </span>
              </label>
            </div>

            <div className="text-xs font-mono text-slate-400">
              Showing {filteredBeds.length} Beds Available / Occupied
            </div>
          </div>

          {/* Grid Layout: Inventory + Detail Drawer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Bed Cards (8 Cols) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredBeds.map((bed) => {
                const isSelected = selectedBed?.id === bed.id;

                return (
                  <div
                    key={bed.id}
                    className={`p-5 rounded-2xl border transition-all relative ${
                      isSelected
                        ? "bg-oxford-900 border-brass-400 shadow-xl shadow-brass-500/10"
                        : bed.isOccupied
                        ? "bg-oxford-950/60 border-oxford-900 opacity-75"
                        : "bg-oxford-900/60 border-oxford-800 hover:border-oxford-700 hover:bg-oxford-900"
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-serif text-lg font-bold text-slate-100">
                            Room {bed.roomNumber}
                          </h4>
                          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-oxford-800 text-brass-300 border border-brass-400/20">
                            {bed.bedLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 capitalize">
                          Floor {bed.floor} • {bed.roomType.replace("_", " ").toLowerCase()}
                        </p>
                      </div>

                      {bed.isOccupied ? (
                        <span className="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-rose-950/60 text-rose-400 border border-rose-800/40">
                          Occupied
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                          Available
                        </span>
                      )}
                    </div>

                    {/* Features Pills */}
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
                        Wooden Wardrobe
                      </span>
                    </div>

                    {/* Pricing & CTA */}
                    <div className="flex items-center justify-between pt-3 border-t border-oxford-800/70">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                          All-Inclusive Rent
                        </p>
                        <p className="text-base font-mono font-bold text-slate-100">
                          ₹{bed.monthlyRent}
                          <span className="text-xs font-normal text-slate-400">/mo</span>
                        </p>
                      </div>

                      {bed.isOccupied ? (
                        <div className="text-right text-[11px] text-slate-500">
                          <span>Tenant: {bed.currentTenant?.name}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleBedSelect(bed)}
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

            {/* Allotment & Lease Drawer (4 Cols) */}
            <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-6">
              <div className="border-b border-oxford-800 pb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
                  Hostel Booking Desk
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-100 mt-1">
                  {selectedBed
                    ? `Room ${selectedBed.roomNumber} • ${selectedBed.bedLabel}`
                    : "Choose an Available Bed"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Includes 3 hot daily meals, laundry, housekeeping, and study room access.
                </p>
              </div>

              {selectedBed ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Room Category:</span>
                      <span className="font-semibold text-slate-200 capitalize">
                        {selectedBed.roomType.replace("_", " ").toLowerCase()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="font-mono font-semibold text-slate-100">
                        ₹{selectedBed.monthlyRent}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Refundable Security Deposit:</span>
                      <span className="font-mono text-slate-200">
                        ₹{selectedBed.depositAmount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Combined Study Room Pass:</span>
                      <span className="font-semibold text-emerald-400">Complimentary 100% Off</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-oxford-800 flex justify-between text-sm font-bold text-slate-100">
                    <span>Due at Onboarding</span>
                    <span className="font-mono text-brass-300">
                      ₹{selectedBed.monthlyRent + selectedBed.depositAmount}
                    </span>
                  </div>

                  {bookingConfirmed ? (
                    <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs space-y-2 text-center animate-in zoom-in-95">
                      <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
                      <p className="font-bold text-sm">Bed Pre-Booked Successfully!</p>
                      <p className="text-[11px] text-emerald-400/90 leading-tight">
                        Warden notification sent. Please bring your Aadhaar Card and 2 passport photos for room key & RFID issuance.
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={handleConfirmBed}
                      className="w-full py-3 px-4 rounded-xl bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-brass-500/20 flex items-center justify-center gap-2 transition-all"
                    >
                      <span>Complete Bed Allotment</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center space-y-3 text-slate-400">
                  <Building2 className="w-10 h-10 mx-auto text-oxford-700" />
                  <p className="text-xs">
                    Select any green available bed to review lease terms, monthly meal inclusions, and rent breakdown.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mess Menu Tab */}
      {activeTab === "MESS" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-slate-100">
                Weekly Dietary & Mess Planner
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Prepared fresh with zero artificial preservatives • Pure RO water plant • Special Sunday Feast
              </p>
            </div>
            <button className="px-3 py-1.5 rounded-lg bg-oxford-950 border border-oxford-700 text-xs text-brass-300 hover:text-white">
              Mark Meal Leave (Get Rebate)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-brass-400">
                Breakfast (07:30 AM – 09:30 AM)
              </span>
              <h4 className="font-semibold text-sm text-slate-100">
                Aloo Paratha / Poha + Boiled Sprouts & Filter Milk
              </h4>
              <p className="text-xs text-slate-400">Unlimited servings with curd and fresh pickle.</p>
            </div>

            <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-emerald-400">
                Lunch (12:30 PM – 02:30 PM)
              </span>
              <h4 className="font-semibold text-sm text-slate-100">
                Dal Tadka, Seasonal Mix Veg, Jeera Rice & Hot Chapatis
              </h4>
              <p className="text-xs text-slate-400">Accompanied with green salad and sweet gulab jamun.</p>
            </div>

            <div className="p-4 rounded-xl bg-oxford-950 border border-oxford-800 space-y-2">
              <span className="text-[10px] font-mono uppercase font-bold text-sky-400">
                Dinner (08:00 PM – 10:00 PM)
              </span>
              <h4 className="font-semibold text-sm text-slate-100">
                Shahi Paneer / Egg Curry, Yellow Dal, Phulkas & Kheer
              </h4>
              <p className="text-xs text-slate-400">Light, digestible nutritious dinner for evening study.</p>
            </div>
          </div>
        </div>
      )}

      {/* Gate Pass & Biometrics Tab */}
      {activeTab === "GATE_PASS" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-slate-100">
                Digital Gate Pass & Outing Request
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Warden approved passes with automated SMS notification to registered guardians.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-oxford-950 border border-oxford-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-100">Generate Instant Outing Pass</h4>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Reason for Outing</label>
                  <input
                    type="text"
                    defaultValue="Library late study session & coaching tests"
                    className="w-full px-3 py-2 rounded-lg bg-oxford-900 border border-oxford-700 text-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Departure</label>
                    <input
                      type="text"
                      defaultValue="07:00 PM Today"
                      className="w-full px-3 py-2 rounded-lg bg-oxford-900 border border-oxford-700 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Expected Return</label>
                    <input
                      type="text"
                      defaultValue="10:00 PM Today"
                      className="w-full px-3 py-2 rounded-lg bg-oxford-900 border border-oxford-700 text-slate-200"
                    />
                  </div>
                </div>
                <button className="w-full py-2.5 rounded-lg bg-brass-500 text-oxford-950 font-semibold uppercase text-xs tracking-wider">
                  Generate Warden QR Pass
                </button>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-oxford-950 border border-oxford-800 flex flex-col items-center justify-center text-center space-y-3">
              <div className="p-4 rounded-xl bg-white text-slate-950 shadow-inner">
                <QrCode className="w-28 h-28" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold text-emerald-400">PASS #GP-8831 (ACTIVE)</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Scan at Main Security Turnstile for biometric logging
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
