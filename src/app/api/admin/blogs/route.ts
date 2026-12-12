import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import { estimateReadingMinutes, generateSlug } from "@/lib/ai-layout";

const blogPhotoSchema = z.object({
  url: z.string().min(1),
  caption: z.string().optional().nullable(),
  altText: z.string().optional().nullable(),
  isCover: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const blogSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3).max(200),
  slug: z.string().optional(),
  excerpt: z.string().min(4).max(500),
  contentMarkdown: z.string().min(10),
  category: z.string().min(2).max(80).default("Study Strategy"),
  tags: z.array(z.string()).default([]),
  galleryLayout: z.string().default("AUTO_AI"),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED"]).default("PUBLISHED"),
  photos: z.array(blogPhotoSchema).default([]),
});

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const blogs = await prisma.blogPost.findMany({
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
      author: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ blogs });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid blog data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = generateSlug(d.slug || d.title);
    const exists = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.blogPost.create({
      data: {
        slug,
        title: d.title,
        excerpt: d.excerpt,
        contentMarkdown: d.contentMarkdown,
        category: d.category,
        tagsJson: JSON.stringify(d.tags),
        readingMinutes: estimateReadingMinutes(d.contentMarkdown),
        galleryLayout: d.galleryLayout,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        status: d.status,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
        authorId: auth.user.id,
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
      action: "BLOG_CREATE",
      entity: "BlogPost",
      entityId: created.id,
      diff: { title: created.title, photoCount: created.photos.length },
    });

    return NextResponse.json({ blog: created }, { status: 201 });
  } catch (err) {
    console.error("Create blog error:", err);
    return NextResponse.json({ error: "Failed to publish blog post" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: "Valid blog id and fields required" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      await tx.blogPhoto.deleteMany({ where: { blogId: d.id } });
      return tx.blogPost.update({
        where: { id: d.id },
        data: {
          title: d.title,
          excerpt: d.excerpt,
          contentMarkdown: d.contentMarkdown,
          category: d.category,
          tagsJson: JSON.stringify(d.tags),
          readingMinutes: estimateReadingMinutes(d.contentMarkdown),
          galleryLayout: d.galleryLayout,
          seoTitle: d.seoTitle || null,
          seoDescription: d.seoDescription || null,
          status: d.status,
          publishedAt: d.status === "PUBLISHED" ? new Date() : undefined,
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
      action: "BLOG_UPDATE",
      entity: "BlogPost",
      entityId: updated.id,
      diff: { title: updated.title, photoCount: updated.photos.length },
    });

    return NextResponse.json({ blog: updated });
  } catch (err) {
    console.error("Update blog error:", err);
    return NextResponse.json({ error: "Failed to update blog post" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Blog id is required" }, { status: 400 });
  }

  await prisma.blogPost.delete({ where: { id } });
  await recordAuditLog({
    actorId: auth.user.id,
    action: "BLOG_DELETE",
    entity: "BlogPost",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
