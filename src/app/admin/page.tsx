"use client";

import { useState } from "react";
import { 
  ShieldCheck, 
  Armchair, 
  Building2, 
  GraduationCap, 
  DollarSign, 
  Users, 
  Send, 
  Plus, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  Youtube, 
  Lock 
} from "lucide-react";
import { MOCK_STUDY_SEATS, MOCK_HOSTEL_BEDS, MOCK_COACHING_BATCHES } from "@/lib/mock-data";

export default function AdminPage() {
  const [activeAdminTab, setActiveAdminTab] = useState<"OVERVIEW" | "DESKS" | "HOSTEL" | "CONTENT">("OVERVIEW");
  const [whatsappSent, setWhatsappSent] = useState<Record<string, boolean>>({});

  const handleSendReminder = (tenantId: string) => {
    setWhatsappSent((prev) => ({ ...prev, [tenantId]: true }));
  };

  const occupiedDesksCount = MOCK_STUDY_SEATS.filter(
    (s) => s.statusByShift.MORNING === "RESERVED"
  ).length;

  const occupiedBedsCount = MOCK_HOSTEL_BEDS.filter((b) => b.isOccupied).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oxford-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-brass-500/20 text-brass-400 border border-brass-400/30">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-100">
              Chapter One Master Control
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Role: Super Administrator • Flagship Campus Allotment Engine
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            System Live & Syncing (100% SLA)
          </span>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Desk Occupancy</span>
            <Armchair className="w-4 h-4 text-brass-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-slate-100">
              {Math.round((occupiedDesksCount / MOCK_STUDY_SEATS.length) * 100)}%
            </span>
            <span className="text-xs font-mono text-slate-400">
              ({occupiedDesksCount}/{MOCK_STUDY_SEATS.length} Desks)
            </span>
          </div>
          <p className="text-[11px] text-emerald-400 font-mono">
            Morning Shift at capacity
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Hostel Beds</span>
            <Building2 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-slate-100">
              {occupiedBedsCount}/{MOCK_HOSTEL_BEDS.length}
            </span>
            <span className="text-xs font-mono text-emerald-400">
              ({MOCK_HOSTEL_BEDS.length - occupiedBedsCount} Vacant)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            3 admissions pending verification
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Enrolled Scholars</span>
            <GraduationCap className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-slate-100">736</span>
            <span className="text-xs font-mono text-emerald-400">+48 this week</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Across UPSC, JEE & NEET Batches
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Monthly Run Rate</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-bold text-slate-100">₹4.82L</span>
            <span className="text-xs font-mono text-emerald-400">92% Collected</span>
          </div>
          <p className="text-[11px] text-amber-400 font-mono">
            ₹38,500 due in 3 days
          </p>
        </div>
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-oxford-800 pb-3">
        {[
          { id: "OVERVIEW", label: "Executive Log" },
          { id: "DESKS", label: "Desk Configurator" },
          { id: "HOSTEL", label: "Hostel & Rent Register" },
          { id: "CONTENT", label: "Upload Notes & Exams" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAdminTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
              activeAdminTab === tab.id
                ? "bg-brass-500 text-oxford-950 font-bold"
                : "text-slate-400 hover:text-white hover:bg-oxford-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Executive Log & Automated WhatsApp Invoicing */}
      {activeAdminTab === "OVERVIEW" && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-100">
                  Automated Rent & Renewal Notifications
                </h3>
                <p className="text-xs text-slate-400">
                  Automated WhatsApp reminders dispatched 3 days prior to shift or hostel due date
                </p>
              </div>
              <button className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Broadcast All Dues</span>
              </button>
            </div>

            <div className="divide-y divide-oxford-800">
              {MOCK_HOSTEL_BEDS.filter((b) => b.isOccupied).map((b) => {
                const tenant = b.currentTenant!;
                const isSent = whatsappSent[b.id];

                return (
                  <div
                    key={b.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-200">
                        {tenant.name} • Room {b.roomNumber} ({b.bedLabel})
                      </p>
                      <p className="text-slate-400 text-[11px] font-mono">
                        Contact: {tenant.contact} • Rent: ₹{b.monthlyRent}/mo
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-800/40 text-[10px] font-mono">
                        Invoice Due: 5 Nov 2026
                      </span>

                      {isSent ? (
                        <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>WhatsApp Dispatched</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSendReminder(b.id)}
                          className="px-3 py-1.5 rounded-lg bg-oxford-800 hover:bg-brass-500 hover:text-oxford-950 text-slate-200 font-semibold border border-oxford-700 transition-colors"
                        >
                          Send WhatsApp Reminder
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Desk Configurator */}
      {activeAdminTab === "DESKS" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-slate-100">
                Floor 1 & 2 Desk Overrides
              </h3>
              <p className="text-xs text-slate-400">
                Instantly toggle any desk between Available, Maintenance, or Admin Hold
              </p>
            </div>
            <span className="text-xs font-mono text-brass-300">
              IoT Turnstiles Synced
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {MOCK_STUDY_SEATS.slice(0, 24).map((seat) => (
              <div
                key={seat.id}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 text-center space-y-2"
              >
                <div className="font-mono text-sm font-bold text-slate-200">
                  {seat.seatNumber}
                </div>
                <div className="text-[10px] text-slate-400 capitalize">
                  {seat.tier.replace("_", " ")}
                </div>
                <button className="w-full py-1 text-[10px] font-mono uppercase font-semibold rounded bg-oxford-800 hover:bg-brass-500 hover:text-oxford-950 text-slate-300 transition-colors">
                  {seat.statusByShift.MORNING === "RESERVED" ? "Reserved" : "Free"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Hostel Register */}
      {activeAdminTab === "HOSTEL" && (
        <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Hostel Resident Master Roster
            </h3>
            <button className="px-3 py-1.5 rounded-lg bg-brass-500 text-oxford-950 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Admit New Tenant</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-oxford-950 text-slate-400 uppercase font-mono text-[10px] border-b border-oxford-800">
                <tr>
                  <th className="p-3">Room / Bed</th>
                  <th className="p-3">Tenant Name</th>
                  <th className="p-3">Course / Target</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Monthly Rent</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-oxford-800/60">
                {MOCK_HOSTEL_BEDS.map((bed) => (
                  <tr key={bed.id} className="hover:bg-oxford-950/40">
                    <td className="p-3 font-mono font-bold text-slate-200">
                      Room {bed.roomNumber} ({bed.bedLabel})
                    </td>
                    <td className="p-3 text-slate-300">
                      {bed.currentTenant?.name || <span className="text-slate-500">— Vacant —</span>}
                    </td>
                    <td className="p-3 text-slate-400">
                      {bed.currentTenant?.course || "—"}
                    </td>
                    <td className="p-3 font-mono text-slate-400">
                      {bed.currentTenant?.contact || "—"}
                    </td>
                    <td className="p-3 font-mono font-semibold text-slate-200">
                      ₹{bed.monthlyRent}
                    </td>
                    <td className="p-3">
                      {bed.isOccupied ? (
                        <span className="px-2 py-0.5 rounded bg-rose-950/60 text-rose-400 border border-rose-800/40 font-mono text-[10px]">
                          Active Tenant
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 font-mono text-[10px]">
                          Vacant
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Content Upload Form */}
      {activeAdminTab === "CONTENT" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-brass-400" />
              <span>Publish Handwritten PDF Notes</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Title of Study Material</label>
                <input
                  type="text"
                  placeholder="e.g. Modern History PYQ Revision Matrix"
                  className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Exam Category</label>
                  <select className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200">
                    <option>UPSC Civil Services</option>
                    <option>JEE Advanced</option>
                    <option>NEET Medical</option>
                    <option>SSC CGL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Access Tier</label>
                  <select className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200">
                    <option>Free (Lead Capture)</option>
                    <option>Enrolled Batch Only</option>
                  </select>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-dashed border-oxford-700 bg-oxford-950/60 text-center space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-500" />
                <p className="text-slate-300">Drag & Drop PDF notes file here</p>
                <p className="text-[10px] text-slate-500">Cloudflare R2 Stamping Pipeline Ready</p>
              </div>

              <button className="w-full py-2.5 rounded-lg bg-brass-500 text-oxford-950 font-bold uppercase tracking-wider text-xs">
                Upload & Enable Dynamic Watermark
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-100 flex items-center gap-2">
              <Youtube className="w-5 h-5 text-rose-500" />
              <span>Sync YouTube Channel / Video</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">YouTube Video URL / ID</label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Attach Accompanying PDF Notes</label>
                <select className="w-full px-3 py-2 rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200">
                  <option>Select from uploaded PDF vault...</option>
                  <option>Modern Indian History Timeline (48 Pages)</option>
                  <option>Electromagnetism Quick Cheatsheet (16 Pages)</option>
                </select>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                When synced, students watching this video on the website can download the lecture’s handwritten notes with one click, capturing verified student leads.
              </p>

              <button className="w-full py-2.5 rounded-lg bg-rose-600 text-white font-bold uppercase tracking-wider text-xs">
                Sync Video with Notes Bundle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
