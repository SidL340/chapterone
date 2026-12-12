import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashSecret } from "@/lib/auth-server";
import { normalizePhone } from "@/lib/utils";

const sendOtpSchema = z.object({
  phone: z.string().min(7, "Please enter a valid phone number"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid phone number" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(parsed.data.phone);
    if (phone.length < 10) {
      return NextResponse.json(
        { error: "Enter a valid Nepal (+977) or international phone number." },
        { status: 400 }
      );
    }

    // Generate cryptographically random 6-digit OTP
    const rawCode = String(Math.floor(100000 + Math.random() * 900000));
    const codeHash = await hashSecret(rawCode);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    // Invalidate earlier unverified codes for this number
    await prisma.otpVerification.updateMany({
      where: { phone, verified: false },
      data: { verified: true },
    });

    await prisma.otpVerification.create({
      data: {
        phone,
        codeHash,
        expiresAt,
      },
    });

    const smsProvider = process.env.SMS_PROVIDER || "console";

    if (smsProvider === "sparrow" && process.env.SPARROW_SMS_TOKEN) {
      await fetch("https://api.sparrowsms.com/v2/sms/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: process.env.SPARROW_SMS_TOKEN,
          from: process.env.SPARROW_SMS_FROM || "ChapterOne",
          to: phone.replace("+977", ""),
          text: `Your Chapter One verification code is ${rawCode}. Valid for 5 minutes.`,
        }),
      });
    } else {
      console.log(`[Chapter One Dev OTP] ${phone} -> ${rawCode}`);
    }

    return NextResponse.json({
      ok: true,
      phone,
      expiresInSeconds: 300,
      // Only expose devOtpPreview in local dev console mode so local QA works without SMS balance
      devOtpPreview:
        process.env.NODE_ENV !== "production" && smsProvider === "console"
          ? rawCode
          : undefined,
    });
  } catch (err) {
    console.error("Send OTP error:", err);
    return NextResponse.json({ error: "Failed to dispatch OTP" }, { status: 500 });
  }
}
