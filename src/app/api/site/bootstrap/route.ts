import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseAiDesignConfig } from "@/lib/ai-layout";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const now = new Date();
    const [settings, branches, offers, socialLinks, socialShowcase] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.branch.findMany({
        where: { isActive: true },
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      }),
      prisma.splashOffer.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      }),
      prisma.socialLink.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.socialShowcaseItem.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return NextResponse.json({
      settings: settings
        ? {
            ...settings,
            aiDesignConfig: parseAiDesignConfig(settings.aiDesignConfigJson),
          }
        : null,
      branches,
      primaryBranch: branches.find((b) => b.isPrimary) || branches[0] || null,
      offers,
      socialLinks,
      socialShowcase,
    });
  } catch (err) {
    console.error("Bootstrap API error:", err);
    return NextResponse.json({ error: "Failed to load site configuration" }, { status: 500 });
  }
}
