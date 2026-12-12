"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Armchair,
  Building2,
  Briefcase,
  FileText,
  Megaphone,
  Share2,
  MapPin,
  Sparkles,
  Users,
  Activity,
} from "lucide-react";
import ServicesBlogsCms from "@/components/admin/ServicesBlogsCms";
import SiteGrowthCms from "@/components/admin/SiteGrowthCms";
import AiDesignStudio from "@/components/admin/AiDesignStudio";

type AdminTab =
  | "OVERVIEW"
  | "SERVICES"
  | "BLOGS"
  | "OFFERS"
  | "SOCIAL"
  | "MAPS"
  | "AI_DESIGN"
  | "CRM"
  | "OPS";

interface DashboardData {
  kpis: {
    totalSeats: number;
    activeSeatBookings: number;
    totalBeds: number;
    occupiedBeds: number;
    servicesCount: number;
    blogsCount: number;
    newInquiriesCount: number;
    activeOffersCount: number;
  };
  seats: Array<{
    id: string;
    seatNumber: string;
    tier: string;
    status: string;
  }>;
  beds: Array<{
    id: string;
    bedLabel: string;
    isOccupied: boolean;
    room: {
      roomNumber: string;
      monthlyRent: number;
      roomType: string;
    };
    bookings: Array<{
      user: { name: string; phone: string | null };
    }>;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entity: string;
    createdAt: string;
    actor: { name: string; role: string } | null;
  }>;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("OVERVIEW");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (res.ok) {
      setDashboard(await res.json());
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const toggleSeatStatus = async (seatId: string) => {
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_SEAT", seatId }),
    });
    loadDashboard();
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof ShieldCheck }> = [
    { id: "OVERVIEW", label: "Overview", icon: Activity },
    { id: "SERVICES", label: "Services & Photos", icon: Briefcase },
    { id: "BLOGS", label: "Blogs & Photos", icon: FileText },
    { id: "OFFERS", label: "Splash & Offers", icon: Megaphone },
    { id: "SOCIAL", label: "Social Showcase", icon: Share2 },
    { id: "MAPS", label: "Google Map & Branches", icon: MapPin },
    { id: "AI_DESIGN", label: "AI Design Studio", icon: Sparkles },
    { id: "CRM", label: "Inquiries & Org", icon: Users },
    { id: "OPS", label: "Desks & Hostel Ops", icon: Armchair },
  ];

  const kpis = dashboard?.kpis;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oxford-800 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-brass-500/20 text-brass-400 border border-brass-400/30">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="font-serif text-3xl font-bold text-slate-100">
              Chapter One Master CMS & Operations
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1.5 font-mono">
            Full Dynamic Website Control • Multi-Photo Galleries • AI Design Auto-Adjuster • WhatsApp CRM
          </p>
        </div>

        <span className="text-xs font-mono px-3 py-1.5 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800 self-start sm:self-auto">
          RBAC Verified • Live DB Sync
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Services & Blogs</span>
            <Briefcase className="w-4 h-4 text-brass-400" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-slate-100">
            {kpis ? `${kpis.servicesCount} / ${kpis.blogsCount}` : "—"}
          </div>
          <p className="text-[11px] font-mono text-slate-400">
            Active CMS Services & Blogs
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>New Inquiries</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-slate-100">
            {kpis ? kpis.newInquiriesCount : "—"}
          </div>
          <p className="text-[11px] font-mono text-emerald-400">
            WhatsApp Leads Awaiting Follow-up
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Study Desks</span>
            <Armchair className="w-4 h-4 text-sky-400" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-slate-100">
            {kpis ? `${kpis.activeSeatBookings}/${kpis.totalSeats}` : "—"}
          </div>
          <p className="text-[11px] font-mono text-slate-400">
            Active Shift Seat Allocations
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
            <span>Hostel Beds</span>
            <Building2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-slate-100">
            {kpis ? `${kpis.occupiedBeds}/${kpis.totalBeds}` : "—"}
          </div>
          <p className="text-[11px] font-mono text-slate-400">
            {kpis ? `${kpis.activeOffersCount} Active Splash/Offers` : "Loading..."}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-oxford-800 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-brass-500 text-oxford-950 font-bold shadow-sm"
                  : "bg-oxford-900/70 text-slate-300 hover:text-white border border-oxford-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Workspace Tab */}
      {activeTab === "OVERVIEW" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Recent Staff & System Audit Trail
            </h3>
            <div className="divide-y divide-oxford-800 text-xs">
              {(dashboard?.auditLogs || []).map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-brass-300 font-semibold">
                      {log.action}
                    </span>{" "}
                    <span className="text-slate-400">on {log.entity}</span>
                    {log.actor && (
                      <p className="text-[11px] text-slate-500">
                        By {log.actor.name} ({log.actor.role})
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4 text-xs">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Quick CMS Actions
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab("SERVICES")}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400 text-left font-semibold text-slate-200"
              >
                + Add or Edit Services & Multi-Photo Galleries →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("BLOGS")}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400 text-left font-semibold text-slate-200"
              >
                + Write New Blog Post with Several Photos & AI SEO →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("OFFERS")}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400 text-left font-semibold text-slate-200"
              >
                + Launch Splash Notice Popup / Promotional Offer →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("MAPS")}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400 text-left font-semibold text-slate-200"
              >
                + Update Google Map Embed & Campus WhatsApp →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("AI_DESIGN")}
                className="p-3 rounded-xl bg-oxford-950 border border-oxford-800 hover:border-brass-400 text-left font-semibold text-brass-300"
              >
                ✦ Open AI Design & Layout Auto-Adjuster →
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "SERVICES" && <ServicesBlogsCms mode="SERVICES" />}
      {activeTab === "BLOGS" && <ServicesBlogsCms mode="BLOGS" />}
      {activeTab === "OFFERS" && <SiteGrowthCms section="OFFERS" />}
      {activeTab === "SOCIAL" && <SiteGrowthCms section="SOCIAL" />}
      {activeTab === "MAPS" && <SiteGrowthCms section="MAPS" />}
      {activeTab === "CRM" && <SiteGrowthCms section="CRM" />}
      {activeTab === "AI_DESIGN" && <AiDesignStudio />}

      {activeTab === "OPS" && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Study Sanctuary Seat Status Overrides
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2.5 text-xs">
              {(dashboard?.seats || []).map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  onClick={() => toggleSeatStatus(seat.id)}
                  className={`p-3 rounded-xl border text-center transition-colors ${
                    seat.status === "ACTIVE"
                      ? "bg-oxford-950 border-emerald-700/50 text-slate-100 hover:border-brass-400"
                      : "bg-amber-950/50 border-amber-700/60 text-amber-300"
                  }`}
                >
                  <div className="font-mono font-bold">{seat.seatNumber}</div>
                  <div className="text-[10px] mt-0.5">{seat.status}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Hostel Room & Bed Roster (NPR)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-oxford-950 text-slate-400 font-mono text-[10px] uppercase border-b border-oxford-800">
                  <tr>
                    <th className="p-3">Room & Bed</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Tenant</th>
                    <th className="p-3">Monthly Rent</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-oxford-800/70">
                  {(dashboard?.beds || []).map((b) => (
                    <tr key={b.id}>
                      <td className="p-3 font-mono font-bold text-slate-200">
                        Room {b.room.roomNumber} ({b.bedLabel})
                      </td>
                      <td className="p-3 text-slate-400">{b.room.roomType}</td>
                      <td className="p-3 text-slate-300">
                        {b.bookings[0]?.user?.name || "— Vacant —"}
                      </td>
                      <td className="p-3 font-mono text-slate-200">
                        Rs. {b.room.monthlyRent.toLocaleString()}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                            b.isOccupied
                              ? "bg-rose-950/70 text-rose-300 border border-rose-800/40"
                              : "bg-emerald-950/70 text-emerald-300 border border-emerald-800/40"
                          }`}
                        >
                          {b.isOccupied ? "Occupied" : "Available"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
