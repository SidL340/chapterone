import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-server";
import { isStaffRole } from "@/lib/session";

const sigSchema = z.object({
  batchId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to join live Zoom sessions." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = sigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid batchId is required" }, { status: 400 });
    }

    const batch = await prisma.coachingBatch.findUnique({
      where: { id: parsed.data.batchId },
    });
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    const isStaff = isStaffRole(user.role);
    if (!isStaff) {
      const enrollment = await prisma.enrollment.findUnique({
        where: { userId_batchId: { userId: user.id, batchId: batch.id } },
      });
      if (!enrollment || enrollment.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Active batch enrollment is required to join this live class." },
          { status: 403 }
        );
      }
    }

    const sdkKey = process.env.ZOOM_SDK_KEY || "CH1_ZOOM_SANDBOX_KEY";
    const sdkSecret =
      process.env.ZOOM_SDK_SECRET || "chapterone-zoom-sandbox-secret";
    const meetingNumber = (batch.zoomMeetingId || "9834412901").replace(/\D/g, "");
    const iat = Math.floor(Date.now() / 1000) - 30;
    const exp = iat + 7200; // 2 hours
    const role = isStaff ? 1 : 0;

    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
      "base64url"
    );
    const payload = Buffer.from(
      JSON.stringify({
        sdkKey,
        mn: meetingNumber,
        role,
        iat,
        exp,
        appKey: sdkKey,
        tokenExp: exp,
      })
    ).toString("base64url");
    const sig = crypto
      .createHmac("sha256", sdkSecret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    return NextResponse.json({
      signature: `${header}.${payload}.${sig}`,
      meetingNumber,
      userName: `${user.name} (${user.phone || user.email || "Verified"})`,
      watermark: `${user.name} • ${user.phone || user.email || user.id}`,
      mode: process.env.ZOOM_SDK_KEY ? "ZOOM_WEB_SDK_LIVE" : "SANDBOX_EMBED",
    });
  } catch (err) {
    console.error("Zoom signature error:", err);
    return NextResponse.json({ error: "Failed to sign Zoom session" }, { status: 500 });
  }
}
