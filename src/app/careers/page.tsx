import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/utils";
import { Briefcase, MapPin, MessageCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Careers & Faculty Hiring | Chapter One Nepal",
  description:
    "Open positions for senior educators, exam mentors, and campus coordinators at Chapter One Kathmandu.",
};

export default async function CareersPage() {
  const [jobs, settings] = await Promise.all([
    prisma.jobOpening.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const waNumber = settings?.admissionsWhatsapp || "9779765012316";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-3 border-b-2 border-classroom-mintBorder pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-classroom-mint border border-classroom-mintBorder text-xs font-mono font-bold text-classroom-forest">
          <Briefcase className="w-3.5 h-3.5" />
          <span>Join Our Academic Team</span>
        </span>
        <h1 className="font-serif text-4xl font-bold text-classroom-forestDark">
          Careers at Chapter One
        </h1>
        <p className="text-sm text-classroom-bodyInk">
          We hire passionate Lok Sewa, CEE, and IOE educators as well as dedicated campus operations staff.
        </p>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-classroom-mint text-classroom-forest font-bold">
                  {job.department}
                </span>
                <span className="px-2 py-0.5 rounded bg-classroom-cream text-classroom-bodyInk border border-classroom-birchBorder">
                  {job.employmentType}
                </span>
                <span className="flex items-center gap-1 text-classroom-sageInk">
                  <MapPin className="w-3 h-3" />
                  {job.location}
                </span>
              </div>
              <h2 className="font-serif text-xl font-bold text-classroom-forestDark">
                {job.title}
              </h2>
              <p className="text-xs text-classroom-bodyInk leading-relaxed">
                {job.description}
              </p>
            </div>

            <a
              href={buildWhatsAppUrl(
                waNumber,
                `Namaste Chapter One HR! I would like to apply for the position: ${job.title} (${job.department}).`
              )}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Apply via WhatsApp</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
