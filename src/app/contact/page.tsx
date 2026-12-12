import { prisma } from "@/lib/prisma";
import BranchMapSection from "@/components/BranchMapSection";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";
import SocialShowcaseSection from "@/components/SocialShowcaseSection";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Campus Locations | Chapter One Nepal",
  description:
    "Visit Chapter One Putalisadak Kathmandu campus, check Google Maps directions, or message our admissions team on WhatsApp.",
};

export default async function ContactPage() {
  const [branches, socialLinks, socialShowcase] = await Promise.all([
    prisma.branch.findMany({
      where: { isActive: true },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
    }),
    prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.socialShowcaseItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div className="space-y-3 max-w-3xl border-b border-oxford-800 pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <MapPin className="w-3.5 h-3.5" />
          <span>Campus Visits & Admissions Support</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Visit Chapter One or Connect Instantly
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Tour our silent reading halls and coaching classrooms in Putalisadak, or connect directly with our admissions counselor via WhatsApp.
        </p>
      </div>

      {/* Admin-Configured Google Map & Branches */}
      <BranchMapSection branches={branches} />

      {/* Contact Inquiry Form */}
      <section className="p-6 sm:p-10 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-slate-100">
            Send a Direct Inquiry (Connected to WhatsApp)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Every form submission logs directly into our admissions queue and lets you open a pre-filled WhatsApp chat in one click.
          </p>
        </div>

        <WhatsAppInquiryForm sourcePage="/contact" />
      </section>

      {/* Social Media Links & Showcase */}
      <SocialShowcaseSection links={socialLinks} showcase={socialShowcase} />
    </div>
  );
}
