import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://chapterone.edu.np";

  const staticPaths = [
    "",
    "/services",
    "/study-space",
    "/coaching",
    "/blogs",
    "/resources",
    "/offers",
    "/contact",
    "/inquiry",
    "/about",
    "/faq",
    "/careers",
  ];

  let services: Array<{ slug: string; updatedAt: Date }> = [];
  let blogs: Array<{ slug: string; updatedAt: Date }> = [];
  let legalPages: Array<{ slug: string; updatedAt: Date }> = [];

  try {
    [services, blogs, legalPages] = await Promise.all([
      prisma.service.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.legalPage.findMany({ select: { slug: true, updatedAt: true } }),
    ]);
  } catch {
    // Allow build-time sitemap generation before production DB schema is initialized
  }

  return [
    ...staticPaths.map((p) => ({
      url: `${baseUrl}${p}`,
      lastModified: new Date(),
    })),
    ...services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: s.updatedAt,
    })),
    ...blogs.map((b) => ({
      url: `${baseUrl}/blogs/${b.slug}`,
      lastModified: b.updatedAt,
    })),
    ...legalPages.map((l) => ({
      url: `${baseUrl}/legal/${l.slug}`,
      lastModified: l.updatedAt,
    })),
  ];
}
