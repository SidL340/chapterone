import { prisma } from "@/lib/prisma";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";
import { MessageCircle, ShieldCheck, Clock, Armchair, GraduationCap, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admissions & WhatsApp Inquiry | Chapter One Nepal",
  description:
    "Submit your inquiry for Study Room plans or Coaching classes and connect instantly on WhatsApp.",
};

export default async function InquiryPage() {
  const branch = await prisma.branch.findFirst({
    where: { isPrimary: true, isActive: true },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-xs font-mono text-emerald-300">
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Instant WhatsApp Admissions Desk</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-100">
          Start Your Chapter One Inquiry
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Need help picking a Fan or AC study room plan or Class 6–Bachelor / Entrance tuition batch? Submit this form and connect directly with our Satdobato desk on WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <Armchair className="w-5 h-5 text-brass-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Fan &amp; AC Study Rooms</p>
            <p className="text-slate-400">Fan Rs. 3,000 • AC Rs. 4,500</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <GraduationCap className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Tuition &amp; Entrance Prep</p>
            <p className="text-slate-400">Class 6–Bachelor • +2 • Entrance</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-oxford-900 border border-oxford-800 flex items-center gap-3">
          <FileText className="w-5 h-5 text-sky-400 shrink-0" />
          <div>
            <p className="font-bold text-slate-100">Reference Books &amp; Notes</p>
            <p className="text-slate-400">Loksewa • IOE • Medical • CA</p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-8 rounded-2xl bg-oxford-900 border border-oxford-800 shadow-2xl space-y-6">
        <WhatsAppInquiryForm branchId={branch?.id} sourcePage="/inquiry" />

        <div className="pt-4 border-t border-oxford-800 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Saved in Chapter One Admissions Desk
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-brass-400" />
            Direct counselor reply via WhatsApp
          </span>
        </div>
      </div>
    </div>
  );
}
