import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import {
  generateAiLayoutDirective,
  generateContentSeoAssist,
  parseAiDesignConfig,
} from "@/lib/ai-layout";

const suggestSchema = z.object({
  mode: z.enum(["LAYOUT_DIRECTIVE", "CONTENT_SEO"]).default("LAYOUT_DIRECTIVE"),
  prompt: z.string().optional(),
  title: z.string().optional(),
  bodyText: z.string().optional(),
  kind: z.enum(["BLOG", "SERVICE"]).optional(),
  applyImmediately: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = suggestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid AI request payload" }, { status: 400 });
    }

    if (parsed.data.mode === "CONTENT_SEO") {
      const seo = generateContentSeoAssist({
        title: parsed.data.title || "Chapter One Resource",
        bodyText: parsed.data.bodyText || "",
        kind: parsed.data.kind || "BLOG",
      });
      return NextResponse.json({ seo });
    }

    const [settings, servicesCount, blogsCount, activeOffersCount, socialCount] =
      await Promise.all([
        prisma.siteSettings.findUnique({ where: { id: "default" } }),
        prisma.service.count({ where: { isPublished: true } }),
        prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
        prisma.splashOffer.count({ where: { isActive: true } }),
        prisma.socialLink.count({ where: { isActive: true } }),
      ]);

    const currentConfig = parseAiDesignConfig(settings?.aiDesignConfigJson);
    const result = await generateAiLayoutDirective({
      prompt:
        parsed.data.prompt ||
        "Optimize homepage cadence and keep high-contrast institutional balance.",
      currentConfig,
      stats: { servicesCount, blogsCount, activeOffersCount, socialCount },
    });

    if (parsed.data.applyImmediately && settings) {
      await prisma.siteSettings.update({
        where: { id: "default" },
        data: {
          activeThemePreset: result.proposedConfig.preset,
          aiDesignConfigJson: JSON.stringify(result.proposedConfig),
        },
      });
      await recordAuditLog({
        actorId: auth.user.id,
        action: "AI_LAYOUT_APPLY",
        entity: "SiteSettings",
        entityId: "default",
        diff: { preset: result.proposedConfig.preset, density: result.proposedConfig.density },
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("AI Layout error:", err);
    return NextResponse.json({ error: "AI Layout Engine failed" }, { status: 500 });
  }
}
