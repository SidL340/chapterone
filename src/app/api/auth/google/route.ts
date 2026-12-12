import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionCookie, recordAuditLog } from "@/lib/auth-server";

const googleAuthSchema = z.object({
  idToken: z.string().optional(),
  email: z.string().email().optional(),
  name: z.string().min(2).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = googleAuthSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid Google auth payload" }, { status: 400 });
    }

    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    let verifiedEmail: string | null = null;
    let verifiedName: string | null = null;
    let verifiedGoogleId: string | null = null;

    if (configuredClientId) {
      if (!parsed.data.idToken) {
        return NextResponse.json(
          { error: "Google ID token is required." },
          { status: 400 }
        );
      }

      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(
          parsed.data.idToken
        )}`
      );
      if (!verifyRes.ok) {
        return NextResponse.json(
          { error: "Invalid Google ID token." },
          { status: 401 }
        );
      }

      const tokenInfo = (await verifyRes.json()) as {
        aud?: string;
        email?: string;
        email_verified?: string;
        name?: string;
        sub?: string;
      };

      if (tokenInfo.aud !== configuredClientId || tokenInfo.email_verified !== "true" || !tokenInfo.email) {
        return NextResponse.json(
          { error: "Google token audience or email verification mismatch." },
          { status: 401 }
        );
      }

      verifiedEmail = tokenInfo.email.toLowerCase();
      verifiedName = tokenInfo.name || verifiedEmail.split("@")[0];
      verifiedGoogleId = tokenInfo.sub || null;
    } else if (process.env.NODE_ENV !== "production") {
      // Development sandbox fallback when GOOGLE_CLIENT_ID is not yet provisioned
      verifiedEmail = (parsed.data.email || "aarav.shrestha@chapterone.edu.np").toLowerCase();
      verifiedName = parsed.data.name || "Aarav Shrestha";
      verifiedGoogleId = `dev-google-${verifiedEmail}`;
    } else {
      return NextResponse.json(
        { error: "Google Sign-In is not configured on the server." },
        { status: 503 }
      );
    }

    let user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(verifiedGoogleId ? [{ googleId: verifiedGoogleId }] : []),
          { email: verifiedEmail },
        ],
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: verifiedEmail,
          name: verifiedName,
          googleId: verifiedGoogleId,
          role: "STUDENT",
          kycStatus: "PENDING",
        },
      });
    } else {
      if (!user.isActive) {
        return NextResponse.json(
          { error: "Account is suspended." },
          { status: 403 }
        );
      }
      if (!user.googleId && verifiedGoogleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { googleId: verifiedGoogleId },
        });
      }
    }

    await createSessionCookie(user);
    await recordAuditLog({
      actorId: user.id,
      action: "AUTH_LOGIN_GOOGLE",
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
    console.error("Google auth error:", err);
    return NextResponse.json({ error: "Google authentication failed" }, { status: 500 });
  }
}
