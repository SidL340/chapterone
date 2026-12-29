"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Armchair,
  Briefcase,
  FileText,
  Megaphone,
  Share2,
  MapPin,
  Sparkles,
  Users,
  Activity,
  LogOut,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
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

  const handleAdminLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof ShieldCheck }> = [
    { id: "OVERVIEW", label: "Overview", icon: Activity },
    { id: "SERVICES", label: "Services & Photos", icon: Briefcase },
    { id: "BLOGS", label: "Blogs & Photos", icon: FileText },
    { id: "OFFERS", label: "Splash & Offers", icon: Megaphone },
    { id: "SOCIAL", label: "Social Showcase", icon: Share2 },
    { id: "MAPS", label: "Google Map", icon: MapPin },
    { id: "AI_DESIGN", label: "AI Design Studio", icon: Sparkles },
    { id: "CRM", label: "Inquiries & Org", icon: Users },
    { id: "OPS", label: "Desk Controls", icon: Armchair },
  ];

  const kpis = dashboard?.kpis;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-classroom-mintBorder pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-classroom-mint text-classroom-forest border border-classroom-mintBorder">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-classroom-forestDark">
              Chapter One Admin CMS
            </h1>
          </div>
          <p className="text-xs text-classroom-sageInk mt-1 font-mono">
            Services • Blogs • Multi-Photos • Splash Offers • Google Map • AI Design Studio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="text-[11px] font-mono px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold">
            RBAC Verified • Live DB
          </span>
          <Link
            href="/"
            className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-white text-classroom-forest border border-classroom-mintBorder hover:bg-classroom-mint inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Site</span>
          </Link>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile-Friendly KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div className="p-4 rounded-xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-1">
          <div className="flex items-center justify-between text-classroom-sageInk text-[11px] font-semibold uppercase">
            <span>Services & Blogs</span>
            <Briefcase className="w-3.5 h-3.5 text-classroom-forest" />
          </div>
          <div className="font-serif text-2xl font-bold text-classroom-forestDark">
            {kpis ? `${kpis.servicesCount} / ${kpis.blogsCount}` : "—"}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-1">
          <div className="flex items-center justify-between text-classroom-sageInk text-[11px] font-semibold uppercase">
            <span>New Inquiries</span>
            <Users className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <div className="font-serif text-2xl font-bold text-classroom-forestDark">
            {kpis ? kpis.newInquiriesCount : "—"}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-1">
          <div className="flex items-center justify-between text-classroom-sageInk text-[11px] font-semibold uppercase">
            <span>Study Desks</span>
            <Armchair className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="font-serif text-2xl font-bold text-classroom-forestDark">
            {kpis ? `${kpis.activeSeatBookings}/${kpis.totalSeats}` : "—"}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-1">
          <div className="flex items-center justify-between text-classroom-sageInk text-[11px] font-semibold uppercase">
            <span>Active Offers</span>
            <Megaphone className="w-3.5 h-3.5 text-amber-700" />
          </div>
          <div className="font-serif text-2xl font-bold text-classroom-forestDark">
            {kpis ? kpis.activeOffersCount : "—"}
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable Tab Bar on Mobile */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b-2 border-classroom-mintBorder">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                isActive
                  ? "bg-classroom-forest text-white font-bold shadow-sm"
                  : "bg-white text-classroom-forest hover:bg-classroom-mint border border-classroom-mintBorder"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "OVERVIEW" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-3">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
              Recent Activity Log
            </h3>
            <div className="divide-y divide-classroom-mintBorder text-xs">
              {(dashboard?.auditLogs || []).map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-classroom-forest font-bold">
                      {log.action}
                    </span>{" "}
                    <span className="text-classroom-sageInk">on {log.entity}</span>
                    {log.actor && (
                      <p className="text-[11px] text-classroom-sageInk">
                        {log.actor.name} ({log.actor.role})
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-classroom-sageInk shrink-0">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-3 text-xs">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("SERVICES")}
                className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest hover:bg-classroom-mint/50 text-left font-semibold text-classroom-forestDark transition-colors"
              >
                + Manage Services & Upload Photos →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("BLOGS")}
                className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest hover:bg-classroom-mint/50 text-left font-semibold text-classroom-forestDark transition-colors"
              >
                + Write Blog Post with Multiple Photos →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("OFFERS")}
                className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest hover:bg-classroom-mint/50 text-left font-semibold text-classroom-forestDark transition-colors"
              >
                + Edit Splash Notice & Offers →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("MAPS")}
                className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder hover:border-classroom-forest hover:bg-classroom-mint/50 text-left font-semibold text-classroom-forestDark transition-colors"
              >
                + Configure Google Map & WhatsApp →
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("AI_DESIGN")}
                className="p-3 rounded-xl bg-classroom-mint border border-classroom-mintBorder hover:border-classroom-forest text-left font-bold text-classroom-forest"
              >
                ✦ AI Design & Layout Auto-Adjuster →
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
        <div className="p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
            Study Sanctuary Seat Overrides
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 text-xs">
            {(dashboard?.seats || []).map((seat) => (
              <button
                key={seat.id}
                type="button"
                onClick={() => toggleSeatStatus(seat.id)}
                className={`p-2.5 rounded-xl border text-center transition-colors ${
                  seat.status === "ACTIVE"
                    ? "bg-classroom-cream border-emerald-400 text-classroom-forestDark hover:border-classroom-forest"
                    : "bg-amber-50 border-amber-300 text-amber-900"
                }`}
              >
                <div className="font-mono font-bold">{seat.seatNumber}</div>
                <div className="text-[9px] mt-0.5">{seat.status}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
