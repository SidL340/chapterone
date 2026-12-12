import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";

const socialLinkSchema = z.object({
  kind: z.literal("LINK"),
  id: z.string().optional(),
  platform: z.string().min(2),
  label: z.string().min(2),
  handle: z.string().min(1),
  url: z.string().url("Must be a valid URL"),
  followerCountText: z.string().optional().nullable(),
  isFeaturedInShowcase: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

const socialShowcaseSchema = z.object({
  kind: z.literal("SHOWCASE"),
  id: z.string().optional(),
  platform: z.string().min(2),
  title: z.string().min(2),
  postUrl: z.string().url("Must be a valid post URL"),
  thumbnailUrl: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  publishedLabel: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

const payloadSchema = z.discriminatedUnion("kind", [
  socialLinkSchema,
  socialShowcaseSchema,
]);

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const [links, showcase] = await Promise.all([
    prisma.socialLink.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.socialShowcaseItem.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ links, showcase });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid social payload" },
        { status: 400 }
      );
    }

    if (parsed.data.kind === "LINK") {
      const { kind: _k, id: _i, ...data } = parsed.data;
      const link = await prisma.socialLink.create({ data });
      await recordAuditLog({
        actorId: auth.user.id,
        action: "SOCIAL_LINK_CREATE",
        entity: "SocialLink",
        entityId: link.id,
      });
      return NextResponse.json({ link }, { status: 201 });
    } else {
      const { kind: _k, id: _i, ...data } = parsed.data;
      const item = await prisma.socialShowcaseItem.create({ data });
      await recordAuditLog({
        actorId: auth.user.id,
        action: "SOCIAL_SHOWCASE_CREATE",
        entity: "SocialShowcaseItem",
        entityId: item.id,
      });
      return NextResponse.json({ item }, { status: 201 });
    }
  } catch (err) {
    console.error("Social create error:", err);
    return NextResponse.json({ error: "Failed to save social item" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Valid id and fields required" }, { status: 400 });
    }

    if (parsed.data.kind === "LINK") {
      const { kind: _k, id, ...data } = parsed.data;
      const link = await prisma.socialLink.update({ where: { id }, data });
      return NextResponse.json({ link });
    } else {
      const { kind: _k, id, ...data } = parsed.data;
      const item = await prisma.socialShowcaseItem.update({ where: { id }, data });
      return NextResponse.json({ item });
    }
  } catch (err) {
    console.error("Social update error:", err);
    return NextResponse.json({ error: "Failed to update social item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const kind = req.nextUrl.searchParams.get("kind") || "LINK";
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  if (kind === "SHOWCASE") {
    await prisma.socialShowcaseItem.delete({ where: { id } });
  } else {
    await prisma.socialLink.delete({ where: { id } });
  }

  await recordAuditLog({
    actorId: auth.user.id,
    action: "SOCIAL_DELETE",
    entity: kind,
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
