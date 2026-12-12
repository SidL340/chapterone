import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const [inquiries, testimonials, faculty, faqs, jobs, legalPages] =
    await Promise.all([
      prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.facultyMember.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.jobOpening.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.legalPage.findMany({ orderBy: { slug: "asc" } }),
    ]);

  return NextResponse.json({
    inquiries,
    testimonials,
    faculty,
    faqs,
    jobs,
    legalPages,
  });
}

const orgActionSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("INQUIRY"),
    id: z.string(),
    status: z.string(),
    internalNotes: z.string().optional().nullable(),
  }),
  z.object({
    entity: z.literal("TESTIMONIAL"),
    id: z.string().optional(),
    studentName: z.string().min(2),
    examAndRank: z.string().min(2),
    quote: z.string().min(4),
    photoUrl: z.string().optional().nullable(),
    vertical: z.string().default("STUDY_SPACE"),
    rating: z.number().int().min(1).max(5).default(5),
    isPublished: z.boolean().default(true),
  }),
  z.object({
    entity: z.literal("FACULTY"),
    id: z.string().optional(),
    name: z.string().min(2),
    designation: z.string().min(2),
    bio: z.string().min(4),
    subjects: z.string().min(2),
    experienceYears: z.number().int().default(5),
    avatarUrl: z.string().optional().nullable(),
    isPublished: z.boolean().default(true),
  }),
  z.object({
    entity: z.literal("FAQ"),
    id: z.string().optional(),
    question: z.string().min(3),
    answer: z.string().min(3),
    category: z.string().default("GENERAL"),
    isPublished: z.boolean().default(true),
  }),
  z.object({
    entity: z.literal("JOB"),
    id: z.string().optional(),
    title: z.string().min(2),
    department: z.string().min(2),
    location: z.string().default("Kathmandu"),
    employmentType: z.string().default("Full-time"),
    description: z.string().min(4),
    isActive: z.boolean().default(true),
  }),
  z.object({
    entity: z.literal("LEGAL"),
    id: z.string().optional(),
    slug: z.string().min(2),
    title: z.string().min(2),
    contentMarkdown: z.string().min(4),
  }),
]);

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = orgActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    let record: unknown = null;

    if (d.entity === "INQUIRY") {
      record = await prisma.inquiry.update({
        where: { id: d.id },
        data: { status: d.status, internalNotes: d.internalNotes ?? undefined },
      });
    } else if (d.entity === "TESTIMONIAL") {
      const { entity: _e, id, ...fields } = d;
      record = id
        ? await prisma.testimonial.update({ where: { id }, data: fields })
        : await prisma.testimonial.create({ data: fields });
    } else if (d.entity === "FACULTY") {
      const { entity: _e, id, ...fields } = d;
      record = id
        ? await prisma.facultyMember.update({ where: { id }, data: fields })
        : await prisma.facultyMember.create({ data: fields });
    } else if (d.entity === "FAQ") {
      const { entity: _e, id, ...fields } = d;
      record = id
        ? await prisma.faqItem.update({ where: { id }, data: fields })
        : await prisma.faqItem.create({ data: fields });
    } else if (d.entity === "JOB") {
      const { entity: _e, id, ...fields } = d;
      record = id
        ? await prisma.jobOpening.update({ where: { id }, data: fields })
        : await prisma.jobOpening.create({ data: fields });
    } else if (d.entity === "LEGAL") {
      record = await prisma.legalPage.upsert({
        where: { slug: d.slug },
        update: { title: d.title, contentMarkdown: d.contentMarkdown },
        create: { slug: d.slug, title: d.title, contentMarkdown: d.contentMarkdown },
      });
    }

    await recordAuditLog({
      actorId: auth.user.id,
      action: `ORG_UPSERT_${d.entity}`,
      entity: d.entity,
    });

    return NextResponse.json({ record });
  } catch (err) {
    console.error("Org upsert error:", err);
    return NextResponse.json({ error: "Failed to save organizational record" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const entity = req.nextUrl.searchParams.get("entity");
  const id = req.nextUrl.searchParams.get("id");
  if (!entity || !id) {
    return NextResponse.json({ error: "entity and id are required" }, { status: 400 });
  }

  if (entity === "TESTIMONIAL") await prisma.testimonial.delete({ where: { id } });
  else if (entity === "FACULTY") await prisma.facultyMember.delete({ where: { id } });
  else if (entity === "FAQ") await prisma.faqItem.delete({ where: { id } });
  else if (entity === "JOB") await prisma.jobOpening.delete({ where: { id } });
  else if (entity === "INQUIRY") await prisma.inquiry.delete({ where: { id } });
  else return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });

  await recordAuditLog({
    actorId: auth.user.id,
    action: `ORG_DELETE_${entity}`,
    entity,
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
