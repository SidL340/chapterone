import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createSessionCookie,
  recordAuditLog,
  verifySecret,
} from "@/lib/auth-server";
import { normalizePhone } from "@/lib/utils";

const verifyOtpSchema = z.object({
  phone: z.string().min(7),
  code: z.string().length(6, "OTP must be 6 digits"),
  name: z.string().min(2).max(80).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid verification input" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(parsed.data.phone);
    const otpRecord = await prisma.otpVerification.findFirst({
      where: {
        phone,
        verified: false,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: "No active OTP found. Please request a new code." },
        { status: 400 }
      );
    }

    if (otpRecord.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a fresh code." },
        { status: 400 }
      );
    }

    if (otpRecord.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many failed attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    const isMatch = await verifySecret(parsed.data.code, otpRecord.codeHash);
    if (!isMatch) {
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Incorrect OTP code." }, { status: 401 });
    }

    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          name: parsed.data.name?.trim() || `Scholar ${phone.slice(-4)}`,
          role: "STUDENT",
          kycStatus: "PENDING",
        },
      });
    } else if (!user.isActive) {
      return NextResponse.json(
        { error: "This account is currently suspended. Contact admissions." },
        { status: 403 }
      );
    }

    await createSessionCookie(user);
    await recordAuditLog({
      actorId: user.id,
      action: "AUTH_LOGIN_OTP",
      entity: "User",
      entityId: user.id,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
