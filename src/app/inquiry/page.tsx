import { prisma } from "@/lib/prisma";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";
import { MessageCircle, ShieldCheck, Clock, Armchair, Building2, GraduationCap } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admissions & WhatsApp Inquiry | Chapter One Nepal",
  description:
    "Submit your inquiry for Study Room desk booking, Lok Sewa/CEE/IOE Coaching, or Boys Hostel beds and connect instantly on WhatsApp.",
};

export default async function InquiryPage() {
  const branch = await prisma.branch.findFirst({
    where: { isPrimary: true, isActive: true },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-xs font-mono text-emerald-300">
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Instant WhatsApp Admissions Desk</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Start Your Chapter One Inquiry
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Need help picking the right shift, hybrid coaching batch, or boys hostel room? Fill out this quick brief to save your seat priority and open WhatsApp directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <Armchair className="w-5 h-5 text-brass-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Study Room Shifts</p>
            <p className="text-slate-400">From Rs. 1,800/mo</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <GraduationCap className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Hybrid Coaching</p>
            <p className="text-slate-400">Live Zoom + Offline</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <Building2 className="w-5 h-5 text-sky-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Boys Hostel Suites</p>
            <p className="text-slate-400">3 Meals + 24/7 Security</p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-10 rounded-2xl bg-oxford-900 border border-oxford-800 shadow-2xl space-y-6">
        <WhatsAppInquiryForm
          branchId={branch?.id}
          sourcePage="/inquiry"
        />

        <div className="pt-4 border-t border-oxford-800 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Stored securely in Chapter One Admissions CRM
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-brass-400" />
            Typical counselor response under 5 minutes on WhatsApp
          </span>
        </div>
      </div>
    </div>
  );
}
