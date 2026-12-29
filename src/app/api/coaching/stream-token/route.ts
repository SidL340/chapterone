import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const lectureId = req.nextUrl.searchParams.get("lectureId");
  if (!lectureId) {
    return NextResponse.json({ error: "lectureId is required" }, { status: 400 });
  }

  const lecture = await prisma.recordedLecture.findUnique({
    where: { id: lectureId },
  });
  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const viewerName = user?.name || "Chapter One Satdobato";
  const viewerPhone = user?.phone || user?.email || "Satdobato Campus Revision";

  const expiresAt = Math.floor(Date.now() / 1000) + 120; // 120s short-lived token
  const tokenSecret =
    process.env.JWT_SECRET || "chapterone-dev-secret-change-in-production";
  const token = crypto
    .createHmac("sha256", tokenSecret)
    .update(`${lecture.id}:${user?.id || "guest"}:${expiresAt}`)
    .digest("hex");

  return NextResponse.json({
    lectureId: lecture.id,
    streamUrl: lecture.streamUrl,
    allowOfflineSave: lecture.allowOfflineSave,
    drmToken: token,
    expiresAt,
    watermark: {
      name: viewerName,
      contact: viewerPhone,
      sessionTag: `DRM-${token.slice(0, 8).toUpperCase()}`,
    },
  });
}
