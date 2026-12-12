import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";

const offerSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2).max(200),
  subtitle: z.string().optional().nullable(),
  badgeText: z.string().optional().nullable(),
  bannerImageUrl: z.string().optional().nullable(),
  ctaLabel: z.string().default("Inquire on WhatsApp"),
  ctaUrl: z.string().default("/offers"),
  whatsappPrefillText: z.string().optional().nullable(),
  type: z.enum(["SPLASH_MODAL", "TOP_TICKER", "OFFER_CARD"]).default("SPLASH_MODAL"),
  targetPages: z.array(z.string()).default(["*"]),
  expiresAt: z.string().optional().nullable(),
  showOncePerSession: z.boolean().default(true),
  priority: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const offers = await prisma.splashOffer.findMany({
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ offers });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = offerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid offer data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const offer = await prisma.splashOffer.create({
      data: {
        title: d.title,
        subtitle: d.subtitle || null,
        badgeText: d.badgeText || null,
        bannerImageUrl: d.bannerImageUrl || null,
        ctaLabel: d.ctaLabel,
        ctaUrl: d.ctaUrl,
        whatsappPrefillText: d.whatsappPrefillText || null,
        type: d.type,
        targetPages: JSON.stringify(d.targetPages),
        expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
        showOncePerSession: d.showOncePerSession,
        priority: d.priority,
        isActive: d.isActive,
      },
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "OFFER_CREATE",
      entity: "SplashOffer",
      entityId: offer.id,
    });

    return NextResponse.json({ offer }, { status: 201 });
  } catch (err) {
    console.error("Offer create error:", err);
    return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = offerSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Valid offer id and fields required" }, { status: 400 });
    }

    const d = parsed.data;
    const offer = await prisma.splashOffer.update({
      where: { id: d.id },
      data: {
        title: d.title,
        subtitle: d.subtitle || null,
        badgeText: d.badgeText || null,
        bannerImageUrl: d.bannerImageUrl || null,
        ctaLabel: d.ctaLabel,
        ctaUrl: d.ctaUrl,
        whatsappPrefillText: d.whatsappPrefillText || null,
        type: d.type,
        targetPages: JSON.stringify(d.targetPages),
        expiresAt: d.expiresAt ? new Date(d.expiresAt) : null,
        showOncePerSession: d.showOncePerSession,
        priority: d.priority,
        isActive: d.isActive,
      },
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "OFFER_UPDATE",
      entity: "SplashOffer",
      entityId: offer.id,
    });

    return NextResponse.json({ offer });
  } catch (err) {
    console.error("Offer update error:", err);
    return NextResponse.json({ error: "Failed to update offer" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Offer id is required" }, { status: 400 });
  }

  await prisma.splashOffer.delete({ where: { id } });
  await recordAuditLog({
    actorId: auth.user.id,
    action: "OFFER_DELETE",
    entity: "SplashOffer",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
