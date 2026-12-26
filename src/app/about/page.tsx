import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Award, Users, Star, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Chapter One & Faculty | Nepal",
  description:
    "Meet Chapter One's senior faculty, mentors, and top-ranking students across Lok Sewa, CEE, and IOE.",
};

export default async function AboutPage() {
  const [faculty, testimonials] = await Promise.all([
    prisma.facultyMember.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      <div className="space-y-4 max-w-3xl border-b border-oxford-800 pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <Award className="w-3.5 h-3.5" />
          <span>Our Institution & Mentors</span>
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Built for Disciplined Scholars Across Nepal
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Every Great Journey Begins with Chapter One. Located behind Sapana Ko Ghar in Satdobato, Lalitpur, we unite peaceful Fan &amp; AC reading cubicles, reference libraries, and School to Entrance tuition under one roof.
        </p>
      </div>

      {/* Faculty Directory */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-bold text-slate-100 flex items-center gap-2">
          <Users className="w-6 h-6 text-brass-400" />
          <span>Academic Faculty & Mentors</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faculty.map((f) => (
            <div
              key={f.id}
              className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 flex flex-col sm:flex-row gap-5 items-start"
            >
              {f.avatarUrl && (
                <img
                  src={f.avatarUrl}
                  alt={f.name}
                  className="w-20 h-20 rounded-xl object-cover border border-brass-400/30 shrink-0"
                />
              )}
              <div className="space-y-2">
                <div>
                  <span className="text-[10px] font-mono text-brass-300 uppercase">
                    {f.experienceYears}+ Years Experience
                  </span>
                  <h3 className="font-serif text-xl font-bold text-slate-100">{f.name}</h3>
                  <p className="text-xs font-medium text-emerald-400">{f.designation}</p>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{f.bio}</p>
                <p className="text-[11px] font-mono text-slate-400">
                  Subjects: {f.subjects}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rankers Hall of Fame */}
      <section className="space-y-6 pt-8 border-t border-oxford-800">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl font-bold text-slate-100">
            Scholars & Rankers Testimonials
          </h2>
          <Link
            href="/inquiry"
            className="text-xs font-semibold text-brass-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Join Next Batch</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-2xl bg-oxford-900/80 border border-oxford-800 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-oxford-800">
                <p className="font-serif font-bold text-sm text-slate-100">{t.studentName}</p>
                <p className="text-[11px] font-mono text-brass-300">{t.examAndRank}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
