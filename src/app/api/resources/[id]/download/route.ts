import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-server";

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildStampedPdfBuffer(params: {
  title: string;
  exam: string;
  subject: string;
  studentName: string;
  studentContact: string;
  downloadedAt: string;
}): Buffer {
  const lines = [
    "CHAPTER ONE NEPAL - LICENSED STUDY MATERIAL",
    `Document: ${params.title}`,
    `Exam: ${params.exam} | Subject: ${params.subject}`,
    `Licensed To: ${params.studentName} (${params.studentContact})`,
    `Issued At: ${params.downloadedAt}`,
    "------------------------------------------------------------------",
    "ANTI-PIRACY WATERMARK NOTICE:",
    "This document is digitally fingerprinted to your Chapter One profile.",
    "Unauthorized sharing or commercial resale is prohibited.",
    "------------------------------------------------------------------",
    "Key Revision Framework:",
    "1. Synthesize high-yield Past Year Questions (PYQs) before mock drills.",
    "2. Pair morning sanctuary deep-work blocks with active recall sheets.",
    "3. Access video lectures inside Chapter One Coaching Portal.",
  ];

  const textOps = lines
    .map((line, i) => {
      const y = 760 - i * 24;
      const fontSize = i === 0 ? 14 : i === 1 ? 12 : 10;
      return `BT /F1 ${fontSize} Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`;
    })
    .join("\n");

  const streamContent = `${textOps}\n`;
  const objs = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}endstream\nendobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}

export async function GET(
  _req: NextRequest,
  context: { params: { id: string } }
) {
  const resource = await prisma.noteResource.findUnique({
    where: { id: context.params.id },
  });
  if (!resource) {
    return NextResponse.json({ error: "Resource not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  if (!resource.isFree && !user) {
    return NextResponse.json(
      { error: "Please sign in to download premium batch notes." },
      { status: 401 }
    );
  }

  await prisma.noteResource.update({
    where: { id: resource.id },
    data: { downloadCount: { increment: 1 } },
  });

  const pdfBuffer = buildStampedPdfBuffer({
    title: resource.title,
    exam: resource.exam,
    subject: resource.subject,
    studentName: user?.name || "Registered Visitor",
    studentContact: user?.phone || user?.email || "ChapterOne-Portal",
    downloadedAt: new Date().toISOString(),
  });

  const safeFileName =
    resource.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 50) + "-chapterone.pdf";

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
