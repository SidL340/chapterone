"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Palette,
  Save,
} from "lucide-react";
import {
  AiDesignConfig,
  LayoutDensity,
  SectionKey,
  THEME_PRESETS,
  ThemePresetId,
} from "@/lib/ai-layout";

interface SiteSettingsState {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  admissionsWhatsapp: string;
  admissionsPhone: string;
  supportEmail: string;
  footerBio: string;
  seoTitle: string;
  seoDescription: string;
}

export default function AiDesignStudio() {
  const [settings, setSettings] = useState<SiteSettingsState>({
    brandName: "Chapter One",
    tagline: "Every Great Journey Begins with Chapter One",
    heroHeadline: "",
    heroSubheadline: "",
    heroImageUrl: "",
    admissionsWhatsapp: "9779765012316",
    admissionsPhone: "01-5417111 • 9765012316",
    supportEmail: "admissions@chapterone.edu.np",
    footerBio: "",
    seoTitle: "",
    seoDescription: "",
  });

  const [aiConfig, setAiConfig] = useState<AiDesignConfig | null>(null);
  const [promptInput, setPromptInput] = useState(
    "Prioritize Study Space and Coaching, keep Academic Parchment editorial contrast, compact spacing."
  );
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            brandName: d.settings.brandName || "Chapter One",
            tagline: d.settings.tagline || "",
            heroHeadline: d.settings.heroHeadline || "",
            heroSubheadline: d.settings.heroSubheadline || "",
            heroImageUrl: d.settings.heroImageUrl || "",
            admissionsWhatsapp: d.settings.admissionsWhatsapp || "9779765012316",
            admissionsPhone: d.settings.admissionsPhone || "",
            supportEmail: d.settings.supportEmail || "",
            footerBio: d.settings.footerBio || "",
            seoTitle: d.settings.seoTitle || "",
            seoDescription: d.settings.seoDescription || "",
          });
        }
        if (d.aiDesignConfig) {
          setAiConfig(d.aiDesignConfig);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleGenerateAiLayout = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/ai-layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "LAYOUT_DIRECTIVE",
          prompt: promptInput,
          applyImmediately: false,
        }),
      });
      const data = await res.json();
      if (data.proposedConfig) {
        setAiConfig(data.proposedConfig);
        setAiMessage(
          `[${data.mode}] ${data.summary} — Click "Publish Design & Settings" below to push live.`
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    if (!aiConfig) return;
    const target = index + delta;
    if (target < 0 || target >= aiConfig.sectionOrder.length) return;
    const next = [...aiConfig.sectionOrder];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setAiConfig({ ...aiConfig, sectionOrder: next });
  };

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          activeThemePreset: aiConfig?.preset || "OXFORD_SANCTUARY",
          aiDesignConfigJson: JSON.stringify(aiConfig || {}),
        }),
      });
      if (res.ok) {
        setAiMessage("Site identity, hero copy, and AI design rules published live!");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-xs text-classroom-sageInk">Loading AI Design Studio...</p>;
  }

  return (
    <form onSubmit={handlePublishAll} className="space-y-8">
      {aiMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{aiMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 6 Cols: AI Layout Director */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-5">
          <div className="border-b border-classroom-mintBorder pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-bold text-classroom-forestDark flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-classroom-forest" />
                <span>AI Design & Layout Director</span>
              </h3>
              <p className="text-xs text-classroom-sageInk mt-0.5">
                Automatically tunes layout density, gallery grids, and contrast-checked institutional themes.
              </p>
            </div>

            {aiConfig?.contrastVerified && (
              <span className="px-2.5 py-1 rounded-md bg-classroom-mint border border-classroom-mintBorder text-classroom-forest font-bold font-mono text-[10px] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>WCAG {aiConfig.contrastRatio}:1</span>
              </span>
            )}
          </div>

          {/* Prompt Bar */}
          <div className="space-y-2 text-xs">
            <label className="block text-classroom-forestDark font-semibold">
              Ask AI to Adjust Design & Homepage Priority
            </label>
            <textarea
              rows={2}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            />
            <button
              type="button"
              onClick={handleGenerateAiLayout}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-classroom-mint hover:bg-classroom-mintDeep border border-classroom-mintBorder text-classroom-forest font-bold uppercase tracking-wider flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Layout Adjustment</span>
            </button>
          </div>

          {/* Theme Presets & Density */}
          {aiConfig && (
            <div className="space-y-4 pt-3 border-t border-classroom-mintBorder text-xs">
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-2 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-classroom-forest" />
                  <span>Curated Institutional Preset (No Generic Gradients)</span>
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((key) => {
                    const preset = THEME_PRESETS[key];
                    const selected = aiConfig.preset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setAiConfig({
                            ...aiConfig,
                            preset: key,
                            accentColor: preset.accentHex,
                          })
                        }
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selected
                            ? "bg-classroom-mint border-classroom-forest shadow-sm"
                            : "bg-classroom-cream border-classroom-birchBorder hover:border-classroom-forest/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-classroom-forestDark">{preset.name}</span>
                          <span
                            className="w-4 h-4 rounded-full border border-white/20"
                            style={{ backgroundColor: preset.accentHex }}
                          />
                        </div>
                        <p className="text-[11px] text-classroom-sageInk mt-0.5">{preset.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-classroom-sageInk font-semibold mb-1">Grid Density</label>
                  <select
                    value={aiConfig.density}
                    onChange={(e) =>
                      setAiConfig({
                        ...aiConfig,
                        density: e.target.value as LayoutDensity,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                  >
                    <option value="compact">Compact</option>
                    <option value="balanced">Balanced</option>
                    <option value="editorial">Editorial Spacious</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 pt-5 text-classroom-forestDark font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiConfig.autoGalleryAdaptation}
                    onChange={(e) =>
                      setAiConfig({
                        ...aiConfig,
                        autoGalleryAdaptation: e.target.checked,
                      })
                    }
                  />
                  <span>Auto-adapt Multi-Photo Grids</span>
                </label>
              </div>

              {/* Section Ordering */}
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-2">
                  Homepage Section Sequence (AI or Manual Order)
                </label>
                <div className="space-y-1.5">
                  {aiConfig.sectionOrder.map((sec: SectionKey, idx: number) => (
                    <div
                      key={sec}
                      className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder flex items-center justify-between font-mono text-[11px]"
                    >
                      <span className="text-classroom-forestDark font-semibold">
                        {idx + 1}. {sec.replace("_", " ")}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded bg-white border border-classroom-mintBorder text-classroom-sageInk hover:text-classroom-forestDark disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(idx, 1)}
                          disabled={idx === aiConfig.sectionOrder.length - 1}
                          className="p-1 rounded bg-white border border-classroom-mintBorder text-classroom-sageInk hover:text-classroom-forestDark disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 6 Cols: Global Site Identity & Copy */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4 text-xs">
          <h3 className="font-serif text-xl font-bold text-classroom-forestDark border-b border-classroom-mintBorder pb-3">
            Global Brand, Hero & WhatsApp Contact Settings
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-classroom-sageInk font-semibold mb-1">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>
            <div>
              <label className="block text-classroom-sageInk font-semibold mb-1">Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>
          </div>

          <div>
            <label className="block text-classroom-sageInk font-semibold mb-1">Hero Headline</label>
            <input
              type="text"
              value={settings.heroHeadline}
              onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            />
          </div>

          <div>
            <label className="block text-classroom-sageInk font-semibold mb-1">Hero Subheadline</label>
            <textarea
              rows={3}
              value={settings.heroSubheadline}
              onChange={(e) => setSettings({ ...settings, heroSubheadline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-classroom-sageInk font-semibold mb-1">
                Admissions WhatsApp (Digits e.g. 9779765012316)
              </label>
              <input
                type="text"
                value={settings.admissionsWhatsapp}
                onChange={(e) =>
                  setSettings({ ...settings, admissionsWhatsapp: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono"
              />
            </div>
            <div>
              <label className="block text-classroom-sageInk font-semibold mb-1">Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>
          </div>

          <div>
            <label className="block text-classroom-sageInk font-semibold mb-1">SEO Title</label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            />
          </div>

          <div>
            <label className="block text-classroom-sageInk font-semibold mb-1">SEO Meta Description</label>
            <textarea
              rows={2}
              value={settings.seoDescription}
              onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Publishing..." : "Publish Design & Settings Live"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
