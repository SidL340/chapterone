import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import { generateSlug } from "@/lib/ai-layout";

const photoItemSchema = z.object({
  url: z.string().min(1),
  caption: z.string().optional().nullable(),
  altText: z.string().optional().nullable(),
  isCover: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const serviceSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2).max(160),
  slug: z.string().optional(),
  category: z.string().default("STUDY_SPACE"),
  shortSummary: z.string().min(4).max(400),
  fullDescription: z.string().min(4),
  priceLabel: z.string().min(1).max(80),
  billingCycle: z.string().default("Monthly"),
  features: z.array(z.string()).default([]),
  whatsappTemplate: z.string().optional().nullable(),
  layoutStyle: z.string().default("AUTO_AI"),
  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
  photos: z.array(photoItemSchema).default([]),
});

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const services = await prisma.service.findMany({
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = generateSlug(d.slug || d.title);
    const exists = await prisma.service.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.service.create({
      data: {
        slug,
        title: d.title,
        category: d.category,
        shortSummary: d.shortSummary,
        fullDescription: d.fullDescription,
        priceLabel: d.priceLabel,
        billingCycle: d.billingCycle,
        featuresJson: JSON.stringify(d.features),
        whatsappTemplate: d.whatsappTemplate || null,
        layoutStyle: d.layoutStyle,
        isFeatured: d.isFeatured,
        displayOrder: d.displayOrder,
        isPublished: d.isPublished,
        photos: {
          create: d.photos.map((p, idx) => ({
            url: p.url,
            caption: p.caption || null,
            altText: p.altText || d.title,
            isCover: p.isCover ?? idx === 0,
            sortOrder: p.sortOrder ?? idx,
          })),
        },
      },
      include: { photos: { orderBy: { sortOrder: "asc" } } },
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "SERVICE_CREATE",
      entity: "Service",
      entityId: created.id,
      diff: { title: created.title, photoCount: created.photos.length },
    });

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    console.error("Create service error:", err);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: "Valid service id and fields are required" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.servicePhoto.deleteMany({ where: { serviceId: d.id } });
      return tx.service.update({
        where: { id: d.id },
        data: {
          title: d.title,
          category: d.category,
          shortSummary: d.shortSummary,
          fullDescription: d.fullDescription,
          priceLabel: d.priceLabel,
          billingCycle: d.billingCycle,
          featuresJson: JSON.stringify(d.features),
          whatsappTemplate: d.whatsappTemplate || null,
          layoutStyle: d.layoutStyle,
          isFeatured: d.isFeatured,
          displayOrder: d.displayOrder,
          isPublished: d.isPublished,
          photos: {
            create: d.photos.map((p, idx) => ({
              url: p.url,
              caption: p.caption || null,
              altText: p.altText || d.title,
              isCover: p.isCover ?? idx === 0,
              sortOrder: p.sortOrder ?? idx,
            })),
          },
        },
        include: { photos: { orderBy: { sortOrder: "asc" } } },
      });
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "SERVICE_UPDATE",
      entity: "Service",
      entityId: updated.id,
      diff: { title: updated.title, photoCount: updated.photos.length },
    });

    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error("Update service error:", err);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service id is required" }, { status: 400 });
  }

  await prisma.service.delete({ where: { id } });
  await recordAuditLog({
    actorId: auth.user.id,
    action: "SERVICE_DELETE",
    entity: "Service",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
