import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import { generateSlug } from "@/lib/ai-layout";

function sanitizeGoogleMapEmbedUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Support pasting full Google Maps <iframe src="..."> embed code safely
  const iframeSrcMatch = trimmed.match(/src=["'](https:\/\/[^"']+)["']/i);
  const candidate = iframeSrcMatch ? iframeSrcMatch[1] : trimmed;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return null;
    if (
      url.hostname.includes("google.com") ||
      url.hostname.includes("maps.google") ||
      url.hostname.includes("goo.gl")
    ) {
      return url.toString();
    }
    return null;
  } catch {
    return null;
  }
}

const branchSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2).max(160),
  slug: z.string().optional(),
  address: z.string().min(3).max(400),
  city: z.string().min(2).max(80).default("Kathmandu"),
  phone: z.string().min(5).max(40),
  whatsappNumber: z.string().min(7).max(25),
  email: z.string().email().optional().or(z.literal("")),
  googleMapsEmbedUrl: z.string().optional().nullable(),
  googleMapsPlaceUrl: z.string().optional().nullable(),
  openingHours: z.string().max(180).default("24/7 Open (Study Sanctuary)"),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const branches = await prisma.branch.findMany({
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ branches });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = branchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid branch payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanEmbed = sanitizeGoogleMapEmbedUrl(data.googleMapsEmbedUrl);
    if (data.googleMapsEmbedUrl && !cleanEmbed) {
      return NextResponse.json(
        { error: "Google Map URL must be a valid HTTPS Google Maps embed URL or <iframe> code." },
        { status: 400 }
      );
    }

    if (data.isPrimary) {
      await prisma.branch.updateMany({ data: { isPrimary: false } });
    }

    const branch = await prisma.branch.create({
      data: {
        name: data.name,
        slug: data.slug ? generateSlug(data.slug) : generateSlug(`${data.name}-${Date.now().toString().slice(-4)}`),
        address: data.address,
        city: data.city,
        phone: data.phone,
        whatsappNumber: data.whatsappNumber.replace(/\D/g, ""),
        email: data.email || null,
        googleMapsEmbedUrl: cleanEmbed,
        googleMapsPlaceUrl: data.googleMapsPlaceUrl || null,
        openingHours: data.openingHours,
        isPrimary: data.isPrimary,
        isActive: data.isActive,
      },
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "BRANCH_CREATE",
      entity: "Branch",
      entityId: branch.id,
    });

    return NextResponse.json({ branch }, { status: 201 });
  } catch (err) {
    console.error("Branch create error:", err);
    return NextResponse.json({ error: "Failed to create branch" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = branchSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Valid branch id and fields required" }, { status: 400 });
    }

    const data = parsed.data;
    const cleanEmbed = sanitizeGoogleMapEmbedUrl(data.googleMapsEmbedUrl);
    if (data.googleMapsEmbedUrl && !cleanEmbed) {
      return NextResponse.json(
        { error: "Google Map URL must be a valid HTTPS Google Maps embed URL or <iframe> code." },
        { status: 400 }
      );
    }

    if (data.isPrimary) {
      await prisma.branch.updateMany({
        where: { id: { not: data.id } },
        data: { isPrimary: false },
      });
    }

    const branch = await prisma.branch.update({
      where: { id: data.id },
      data: {
        name: data.name,
        address: data.address,
        city: data.city,
        phone: data.phone,
        whatsappNumber: data.whatsappNumber.replace(/\D/g, ""),
        email: data.email || null,
        googleMapsEmbedUrl: cleanEmbed,
        googleMapsPlaceUrl: data.googleMapsPlaceUrl || null,
        openingHours: data.openingHours,
        isPrimary: data.isPrimary,
        isActive: data.isActive,
      },
    });

    await recordAuditLog({
      actorId: auth.user.id,
      action: "BRANCH_UPDATE",
      entity: "Branch",
      entityId: branch.id,
    });

    return NextResponse.json({ branch });
  } catch (err) {
    console.error("Branch update error:", err);
    return NextResponse.json({ error: "Failed to update branch" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Branch id required" }, { status: 400 });
  }

  const branch = await prisma.branch.findUnique({ where: { id } });
  if (!branch) {
    return NextResponse.json({ error: "Branch not found" }, { status: 404 });
  }
  if (branch.isPrimary) {
    return NextResponse.json(
      { error: "Cannot delete the primary campus branch. Set another branch as primary first." },
      { status: 400 }
    );
  }

  await prisma.branch.delete({ where: { id } });
  await recordAuditLog({
    actorId: auth.user.id,
    action: "BRANCH_DELETE",
    entity: "Branch",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
