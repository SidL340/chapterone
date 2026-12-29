import { prisma } from "@/lib/prisma";
import BranchMapSection from "@/components/BranchMapSection";
import WhatsAppInquiryForm from "@/components/WhatsAppInquiryForm";
import SocialShowcaseSection from "@/components/SocialShowcaseSection";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & Satdobato Campus Map | Chapter One Study Room",
  description:
    "Visit Chapter One Study Room & Tuition Centre behind Sapana Ko Ghar, Satdobato, Lalitpur. View Google Maps directions or call 01-5417111 / 9765012316.",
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
      <div className="space-y-3 max-w-3xl border-b-2 border-classroom-mintBorder pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-classroom-mint border border-classroom-mintBorder text-xs font-mono font-bold text-classroom-forest">
          <MapPin className="w-3.5 h-3.5" />
          <span>Campus Visits & Admissions Support</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-classroom-forestDark">
          Visit Chapter One or Connect Instantly
        </h1>
        <p className="text-sm sm:text-base text-classroom-bodyInk leading-relaxed">
          Tour our quiet Fan &amp; AC study cubicles and tuition classrooms behind Sapana Ko Ghar in Satdobato, Lalitpur (<span className="font-mono font-bold text-classroom-forest">Daily 7:00 AM – 10:00 PM</span>), or connect via WhatsApp.
        </p>
      </div>

      {/* Admin-Configured Google Map & Branches */}
      <BranchMapSection branches={branches} />

      {/* Contact Inquiry Form */}
      <section className="p-6 sm:p-10 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-md space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-classroom-forestDark">
            Send a Direct Inquiry (Connected to WhatsApp)
          </h2>
          <p className="text-xs text-classroom-sageInk mt-1">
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
