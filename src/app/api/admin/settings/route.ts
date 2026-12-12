import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import { parseAiDesignConfig } from "@/lib/ai-layout";

const updateSettingsSchema = z.object({
  brandName: z.string().min(1).max(120).optional(),
  tagline: z.string().min(1).max(180).optional(),
  logoUrl: z.string().nullable().optional(),
  heroHeadline: z.string().min(3).max(240).optional(),
  heroSubheadline: z.string().min(3).max(500).optional(),
  heroImageUrl: z.string().nullable().optional(),
  admissionsWhatsapp: z.string().min(7).max(25).optional(),
  admissionsPhone: z.string().min(7).max(40).optional(),
  supportEmail: z.string().email().optional(),
  footerBio: z.string().max(600).optional(),
  activeThemePreset: z.string().optional(),
  aiDesignConfigJson: z.string().optional(),
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(400).optional(),
});

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });

  return NextResponse.json({
    settings,
    aiDesignConfig: parseAiDesignConfig(settings?.aiDesignConfigJson),
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings payload" },
        { status: 400 }
      );
    }

    const updated = await prisma.siteSettings.update({
      where: { id: "default" },
      data: parsed.data,
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "SITE_SETTINGS_UPDATE",
      entity: "SiteSettings",
      entityId: "default",
      diff: Object.keys(parsed.data),
    });

    return NextResponse.json({
      settings: updated,
      aiDesignConfig: parseAiDesignConfig(updated.aiDesignConfigJson),
    });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Failed to save site settings" }, { status: 500 });
  }
}
