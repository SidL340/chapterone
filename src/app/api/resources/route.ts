import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [notes, exams, videos] = await Promise.all([
      prisma.noteResource.findMany({ orderBy: { uploadedAt: "desc" } }),
      prisma.examAlert.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.youTubeVideo.findMany({ orderBy: { createdAt: "desc" } }),
    ]);

    return NextResponse.json({ notes, exams, videos });
  } catch (err) {
    console.error("Resources GET error:", err);
    return NextResponse.json({ error: "Failed to load resources" }, { status: 500 });
  }
}
