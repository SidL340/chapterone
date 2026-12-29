export type ThemePresetId =
  | "OXFORD_SANCTUARY"
  | "ACADEMIC_PARCHMENT"
  | "ADMISSIONS_HIGH_CONTRAST";

export type LayoutDensity = "compact" | "balanced" | "editorial";

export type SectionKey =
  | "HERO"
  | "SERVICES"
  | "STUDY_MATRIX"
  | "TESTIMONIALS"
  | "BLOGS"
  | "YOUTUBE"
  | "SOCIAL_SHOWCASE"
  | "EXAMS"
  | "MAP_INQUIRY";

export interface AiDesignConfig {
  preset: ThemePresetId;
  density: LayoutDensity;
  sectionOrder: SectionKey[];
  autoGalleryAdaptation: boolean;
  accentColor: string;
  contrastRatio: number;
  contrastVerified: boolean;
  rationale?: string;
}

export interface ThemePresetMeta {
  id: ThemePresetId;
  name: string;
  description: string;
  surfaceBgHex: string;
  textHex: string;
  accentHex: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetMeta> = {
  OXFORD_SANCTUARY: {
    id: "OXFORD_SANCTUARY",
    name: "Oxford Sanctuary (Deep Flagship)",
    description: "Deep Oxford Navy foundation with warm antique brass accents and crisp slate cards.",
    surfaceBgHex: "#060D17",
    textHex: "#F1F5F9",
    accentHex: "#D4A373",
  },
  ACADEMIC_PARCHMENT: {
    id: "ACADEMIC_PARCHMENT",
    name: "Academic Parchment (Editorial Warm)",
    description: "Scholarly warm ivory-contrast reading surfaces paired with Oxford Navy structural bands.",
    surfaceBgHex: "#0B192C",
    textHex: "#FAF7F2",
    accentHex: "#E6D8BF",
  },
  ADMISSIONS_HIGH_CONTRAST: {
    id: "ADMISSIONS_HIGH_CONTRAST",
    name: "Admissions Focus (High-Contrast Gold)",
    description: "High-visibility amber gold conversion highlights for scholarship & intake campaigns.",
    surfaceBgHex: "#060D17",
    textHex: "#FFFFFF",
    accentHex: "#F59E0B",
  },
};

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  "HERO",
  "SERVICES",
  "STUDY_MATRIX",
  "TESTIMONIALS",
  "BLOGS",
  "YOUTUBE",
  "SOCIAL_SHOWCASE",
  "EXAMS",
  "MAP_INQUIRY",
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function computeWcagContrast(fgHex: string, bgHex: string): number {
  const [r1, g1, b1] = hexToRgb(fgHex);
  const [r2, g2, b2] = hexToRgb(bgHex);
  const l1 =
    0.2126 * channelLuminance(r1) +
    0.7152 * channelLuminance(g1) +
    0.0722 * channelLuminance(b1);
  const l2 =
    0.2126 * channelLuminance(r2) +
    0.7152 * channelLuminance(g2) +
    0.0722 * channelLuminance(b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export type ResolvedGalleryMode =
  | "SINGLE_HERO"
  | "DUAL_FRAME"
  | "ASYMMETRIC_TRIPTYCH"
  | "BENTO_CLUSTER"
  | "FILMSTRIP_LIGHTBOX";

export function resolveGalleryMode(
  photoCount: number,
  preference = "AUTO_AI"
): ResolvedGalleryMode {
  if (preference === "EDITORIAL_SPLIT" || preference === "SPLIT") {
    return photoCount <= 1 ? "SINGLE_HERO" : "DUAL_FRAME";
  }
  if (preference === "BENTO" || preference === "MASONRY") {
    return photoCount >= 4 ? "BENTO_CLUSTER" : "ASYMMETRIC_TRIPTYCH";
  }
  if (preference === "CAROUSEL" || preference === "FILMSTRIP") {
    return photoCount >= 2 ? "FILMSTRIP_LIGHTBOX" : "SINGLE_HERO";
  }

  // AUTO_AI deterministic geometry engine
  if (photoCount <= 1) return "SINGLE_HERO";
  if (photoCount === 2) return "DUAL_FRAME";
  if (photoCount === 3) return "ASYMMETRIC_TRIPTYCH";
  if (photoCount <= 5) return "BENTO_CLUSTER";
  return "FILMSTRIP_LIGHTBOX";
}

export function resolveGridCardClasses(
  totalItems: number,
  index: number,
  density: LayoutDensity = "balanced"
): string {
  // Eliminates orphan cards on 5-item, 4-item, or 2-item grids
  if (totalItems === 1) return "md:col-span-6";
  if (totalItems === 2) return "md:col-span-3";
  if (totalItems === 4) {
    return density === "compact" ? "md:col-span-3 lg:col-span-3" : "md:col-span-3";
  }
  if (totalItems === 5) {
    // 2 featured top cards + 3 balanced cards below = zero orphan slots
    return index < 2 ? "md:col-span-3 lg:col-span-3" : "md:col-span-2 lg:col-span-2";
  }
  return "md:col-span-2";
}

export function generateSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || `item-${Date.now()}`
  );
}

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function parseAiDesignConfig(jsonString?: string | null): AiDesignConfig {
  try {
    const parsed = jsonString ? JSON.parse(jsonString) : {};
    const preset: ThemePresetId =
      parsed.preset && parsed.preset in THEME_PRESETS
        ? parsed.preset
        : "OXFORD_SANCTUARY";
    const meta = THEME_PRESETS[preset];
    const contrastRatio = computeWcagContrast(meta.textHex, meta.surfaceBgHex);

    return {
      preset,
      density:
        parsed.density === "compact" ||
        parsed.density === "balanced" ||
        parsed.density === "editorial"
          ? parsed.density
          : "balanced",
      sectionOrder:
        Array.isArray(parsed.sectionOrder) && parsed.sectionOrder.length > 0
          ? parsed.sectionOrder
          : DEFAULT_SECTION_ORDER,
      autoGalleryAdaptation:
        typeof parsed.autoGalleryAdaptation === "boolean"
          ? parsed.autoGalleryAdaptation
          : true,
      accentColor: meta.accentHex,
      contrastRatio,
      contrastVerified: contrastRatio >= 4.5,
      rationale: parsed.rationale,
    };
  } catch {
    const meta = THEME_PRESETS.OXFORD_SANCTUARY;
    return {
      preset: "OXFORD_SANCTUARY",
      density: "balanced",
      sectionOrder: DEFAULT_SECTION_ORDER,
      autoGalleryAdaptation: true,
      accentColor: meta.accentHex,
      contrastRatio: computeWcagContrast(meta.textHex, meta.surfaceBgHex),
      contrastVerified: true,
    };
  }
}

export async function generateAiLayoutDirective(params: {
  prompt: string;
  currentConfig: AiDesignConfig;
  stats: {
    servicesCount: number;
    blogsCount: number;
    activeOffersCount: number;
    socialCount: number;
  };
}): Promise<{
  proposedConfig: AiDesignConfig;
  summary: string;
  mode: "LLM" | "DETERMINISTIC_ENGINE";
}> {
  const p = params.prompt.toLowerCase();

  // Optional Gemini API path if configured
  if (process.env.GEMINI_API_KEY) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are the Chapter One Design Director. Return ONLY valid JSON with keys: preset ("OXFORD_SANCTUARY" | "ACADEMIC_PARCHMENT" | "ADMISSIONS_HIGH_CONTRAST"), density ("compact" | "balanced" | "editorial"), sectionOrder (array containing all of: ${DEFAULT_SECTION_ORDER.join(", ")}), summary (1-2 concise sentences). Never propose neon or generic styles. User directive: "${params.prompt}". Current stats: ${JSON.stringify(params.stats)}.`,
                  },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (geminiRes.ok) {
        const payload = await geminiRes.json();
        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          const preset: ThemePresetId =
            parsed.preset in THEME_PRESETS
              ? parsed.preset
              : params.currentConfig.preset;
          const meta = THEME_PRESETS[preset];
          const contrastRatio = computeWcagContrast(meta.textHex, meta.surfaceBgHex);
          const validOrder: SectionKey[] = Array.isArray(parsed.sectionOrder)
            ? DEFAULT_SECTION_ORDER.filter((k) => parsed.sectionOrder.includes(k)).length ===
              DEFAULT_SECTION_ORDER.length
              ? parsed.sectionOrder
              : params.currentConfig.sectionOrder
            : params.currentConfig.sectionOrder;

          return {
            proposedConfig: {
              preset,
              density:
                parsed.density === "compact" ||
                parsed.density === "balanced" ||
                parsed.density === "editorial"
                  ? parsed.density
                  : params.currentConfig.density,
              sectionOrder: validOrder,
              autoGalleryAdaptation: true,
              accentColor: meta.accentHex,
              contrastRatio,
              contrastVerified: contrastRatio >= 4.5,
              rationale: parsed.summary,
            },
            summary: parsed.summary || "AI layout configuration optimized.",
            mode: "LLM",
          };
        }
      }
    } catch {
      // Fall back seamlessly to deterministic director below
    }
  }

  // Deterministic Design Intelligence Engine (zero external latency)
  let nextPreset: ThemePresetId = params.currentConfig.preset;
  if (p.includes("parchment") || p.includes("warm") || p.includes("editorial") || p.includes("blog")) {
    nextPreset = "ACADEMIC_PARCHMENT";
  } else if (p.includes("offer") || p.includes("admission") || p.includes("scholarship") || p.includes("contrast")) {
    nextPreset = "ADMISSIONS_HIGH_CONTRAST";
  } else if (p.includes("oxford") || p.includes("dark") || p.includes("sanctuary")) {
    nextPreset = "OXFORD_SANCTUARY";
  }

  let nextDensity: LayoutDensity = params.currentConfig.density;
  if (p.includes("compact") || p.includes("dense") || p.includes("tight")) {
    nextDensity = "compact";
  } else if (p.includes("editorial") || p.includes("magazine") || p.includes("spacious")) {
    nextDensity = "editorial";
  } else if (p.includes("balanced") || p.includes("reset")) {
    nextDensity = "balanced";
  }

  // Re-order homepage sections intelligently based on priority keywords
  const priorityScores: Record<SectionKey, number> = {
    HERO: 100,
    SERVICES: 90,
    STUDY_MATRIX: 80,
    TESTIMONIALS: 70,
    BLOGS: 60,
    YOUTUBE: 50,
    SOCIAL_SHOWCASE: 40,
    EXAMS: 30,
    MAP_INQUIRY: 20,
  };

  if (p.includes("blog") || p.includes("article")) priorityScores.BLOGS += 35;
  if (p.includes("service") || p.includes("coaching")) priorityScores.SERVICES += 35;
  if (p.includes("study") || p.includes("seat") || p.includes("desk")) priorityScores.STUDY_MATRIX += 35;
  if (p.includes("youtube") || p.includes("video")) priorityScores.YOUTUBE += 45;
  if (p.includes("social") || p.includes("instagram")) priorityScores.SOCIAL_SHOWCASE += 50;
  if (p.includes("exam") || p.includes("lok sewa") || p.includes("cee")) priorityScores.EXAMS += 55;
  if (p.includes("map") || p.includes("contact") || p.includes("whatsapp") || p.includes("inquiry")) {
    priorityScores.MAP_INQUIRY += 65;
  }

  const nextOrder = [...DEFAULT_SECTION_ORDER].sort(
    (a, b) => priorityScores[b] - priorityScores[a]
  );

  const meta = THEME_PRESETS[nextPreset];
  const contrastRatio = computeWcagContrast(meta.textHex, meta.surfaceBgHex);
  const summary = `Applied ${meta.name} (${contrastRatio}:1 WCAG AA verified) with ${nextDensity} density, adaptive multi-photo gallery rules across ${params.stats.servicesCount} services & ${params.stats.blogsCount} blogs, and prioritized section order (${nextOrder.slice(0, 4).join(" -> ")}).`;

  return {
    proposedConfig: {
      preset: nextPreset,
      density: nextDensity,
      sectionOrder: nextOrder,
      autoGalleryAdaptation: true,
      accentColor: meta.accentHex,
      contrastRatio,
      contrastVerified: contrastRatio >= 4.5,
      rationale: summary,
    },
    summary,
    mode: "DETERMINISTIC_ENGINE",
  };
}

export function generateContentSeoAssist(params: {
  title: string;
  bodyText: string;
  kind: "BLOG" | "SERVICE";
}): {
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  tags: string[];
  suggestedLayout: string;
} {
  const cleanBody = params.bodyText.replace(/[#*_`>\n]+/g, " ").replace(/\s+/g, " ").trim();
  const excerpt =
    cleanBody.length > 160 ? `${cleanBody.slice(0, 157).trim()}...` : cleanBody;
  const seoTitle = `${params.title.slice(0, 54)} | Chapter One Satdobato`;
  const seoDescription =
    cleanBody.length > 150
      ? `${cleanBody.slice(0, 147).trim()}...`
      : `${params.title} — Chapter One Study Room & Tuition Centre, Satdobato, Lalitpur.`;

  const keywords = [
    "Chapter One",
    "Satdobato",
    "Lalitpur",
    "Loksewa",
    "CEE",
    "IOE",
    "Study Room",
    "Tuition",
    "Notes",
  ];
  const matchedTags = keywords.filter((kw) =>
    `${params.title} ${cleanBody}`.toLowerCase().includes(kw.toLowerCase())
  );

  return {
    seoTitle,
    seoDescription,
    excerpt: excerpt || params.title,
    tags: matchedTags.length > 0 ? matchedTags : ["Chapter One", "Academic", "Nepal"],
    suggestedLayout: params.kind === "BLOG" ? "AUTO_AI" : "AUTO_AI",
  };
}
