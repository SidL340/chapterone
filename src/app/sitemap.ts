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
    "/hostel",
    "/blogs",
    "/resources",
    "/offers",
    "/contact",
    "/inquiry",
    "/about",
    "/faq",
    "/careers",
  ];

  const [services, blogs, legalPages] = await Promise.all([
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
