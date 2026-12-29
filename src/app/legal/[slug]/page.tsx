import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LegalDocumentPage({
  params,
}: {
  params: { slug: string };
}) {
  const doc = await prisma.legalPage.findUnique({
    where: { slug: params.slug },
  });

  if (!doc) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div className="space-y-3 border-b-2 border-classroom-mintBorder pb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-classroom-mint border border-classroom-mintBorder text-xs font-mono font-bold text-classroom-forest">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Official Chapter One Policy</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-classroom-forestDark">
          {doc.title}
        </h1>
        <p className="text-xs font-mono text-classroom-sageInk">
          Last Updated: {new Date(doc.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="p-6 sm:p-10 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm">
        <MarkdownRenderer content={doc.contentMarkdown} />
      </div>
    </div>
  );
}
