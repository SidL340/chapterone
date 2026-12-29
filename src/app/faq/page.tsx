import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { HelpCircle, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Frequently Asked Questions | Chapter One Satdobato",
  description:
    "Answers about Chapter One Satdobato Study Room packages (Fan & AC), tuition classes, WhatsApp admissions, and portal security.",
};

export default async function FaqPage() {
  const faqs = await prisma.faqItem.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-3 border-b border-oxford-800 pb-8">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Help Center & Guidelines</span>
        </span>
        <h1 className="font-serif text-4xl font-bold text-slate-100">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-slate-300">
          Everything you need to know about our Fan &amp; AC study cubicles, tuition batches, and Satdobato campus policies.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="p-6 rounded-2xl bg-oxford-900 border border-oxford-800 space-y-2"
          >
            <span className="text-[10px] font-mono uppercase text-brass-300">
              {faq.category.replace("_", " ")}
            </span>
            <h2 className="font-serif text-lg font-bold text-slate-100">
              {faq.question}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-oxford-900/70 border border-oxford-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-lg font-bold text-slate-100">
            Still have questions?
          </h3>
          <p className="text-xs text-slate-400">
            Reach our admissions team directly via WhatsApp or inquiry form.
          </p>
        </div>
        <Link
          href="/inquiry"
          className="px-5 py-2.5 rounded-xl bg-brass-500 text-oxford-950 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
        >
          <span>Ask Admissions</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
