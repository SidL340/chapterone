"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Sparkles,
  CheckCircle2,
  Briefcase,
  FileText,
  Eye,
} from "lucide-react";
import MultiPhotoUploader, { ManagedPhoto } from "./MultiPhotoUploader";
import GalleryRenderer from "../GalleryRenderer";

interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortSummary: string;
  fullDescription: string;
  priceLabel: string;
  billingCycle: string;
  featuresJson: string;
  whatsappTemplate?: string | null;
  layoutStyle: string;
  isFeatured: boolean;
  isPublished: boolean;
  photos: ManagedPhoto[];
}

interface BlogRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentMarkdown: string;
  category: string;
  tagsJson: string;
  readingMinutes: number;
  galleryLayout: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED";
  photos: ManagedPhoto[];
}

export default function ServicesBlogsCms({
  mode,
}: {
  mode: "SERVICES" | "BLOGS";
}) {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewGallery, setPreviewGallery] = useState(false);

  // Service Form State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [svcTitle, setSvcTitle] = useState("");
  const [svcCategory, setSvcCategory] = useState("STUDY_SPACE");
  const [svcSummary, setSvcSummary] = useState("");
  const [svcDesc, setSvcDesc] = useState("");
  const [svcPrice, setSvcPrice] = useState("Rs. 3,000 – Rs. 4,500");
  const [svcCycle, setSvcCycle] = useState("Monthly");
  const [svcFeatures, setSvcFeatures] = useState(
    "Dedicated ergonomic desk\nHigh-speed dual fiber Wi-Fi\nBackup power & lockers"
  );
  const [svcWhatsapp, setSvcWhatsapp] = useState(
    "Namaste Chapter One! I would like to inquire about this service."
  );
  const [svcLayout, setSvcLayout] = useState("AUTO_AI");
  const [svcFeatured, setSvcFeatured] = useState(true);
  const [svcPublished, setSvcPublished] = useState(true);
  const [svcPhotos, setSvcPhotos] = useState<ManagedPhoto[]>([]);

  // Blog Form State
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState("");
  const [blogCategory, setBlogCategory] = useState("Study Strategy");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogTags, setBlogTags] = useState("Chapter One, Kathmandu, Exam Strategy");
  const [blogLayout, setBlogLayout] = useState("AUTO_AI");
  const [blogStatus, setBlogStatus] = useState<"DRAFT" | "SCHEDULED" | "PUBLISHED">(
    "PUBLISHED"
  );
  const [blogSeoTitle, setBlogSeoTitle] = useState("");
  const [blogSeoDesc, setBlogSeoDesc] = useState("");
  const [blogPhotos, setBlogPhotos] = useState<ManagedPhoto[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (mode === "SERVICES") {
        const res = await fetch("/api/admin/services");
        const data = await res.json();
        setServices(data.services || []);
      } else {
        const res = await fetch("/api/admin/blogs");
        const data = await res.json();
        setBlogs(data.blogs || []);
      }
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setSvcTitle("");
    setSvcCategory("STUDY_SPACE");
    setSvcSummary("");
    setSvcDesc("");
    setSvcPrice("Rs. 3,000 – Rs. 4,500");
    setSvcCycle("Monthly");
    setSvcFeatures("");
    setSvcWhatsapp("Namaste Chapter One! I want details about this service.");
    setSvcLayout("AUTO_AI");
    setSvcFeatured(true);
    setSvcPublished(true);
    setSvcPhotos([]);
  };

  const editService = (svc: ServiceRecord) => {
    setEditingServiceId(svc.id);
    setSvcTitle(svc.title);
    setSvcCategory(svc.category);
    setSvcSummary(svc.shortSummary);
    setSvcDesc(svc.fullDescription);
    setSvcPrice(svc.priceLabel);
    setSvcCycle(svc.billingCycle);
    try {
      const parsed = JSON.parse(svc.featuresJson || "[]");
      setSvcFeatures(Array.isArray(parsed) ? parsed.join("\n") : "");
    } catch {
      setSvcFeatures("");
    }
    setSvcWhatsapp(svc.whatsappTemplate || "");
    setSvcLayout(svc.layoutStyle || "AUTO_AI");
    setSvcFeatured(svc.isFeatured);
    setSvcPublished(svc.isPublished);
    setSvcPhotos(svc.photos || []);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingServiceId || undefined,
        title: svcTitle,
        category: svcCategory,
        shortSummary: svcSummary,
        fullDescription: svcDesc,
        priceLabel: svcPrice,
        billingCycle: svcCycle,
        features: svcFeatures
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        whatsappTemplate: svcWhatsapp,
        layoutStyle: svcLayout,
        isFeatured: svcFeatured,
        isPublished: svcPublished,
        photos: svcPhotos,
      };
      const res = await fetch("/api/admin/services", {
        method: editingServiceId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json();
        notify(`Error: ${d.error}`);
        return;
      }
      notify(editingServiceId ? "Service updated with photos!" : "New service created!");
      resetServiceForm();
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Delete this service and its gallery links?")) return;
    await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (editingServiceId === id) resetServiceForm();
    notify("Service deleted.");
    await loadData();
  };

  const resetBlogForm = () => {
    setEditingBlogId(null);
    setBlogTitle("");
    setBlogCategory("Study Strategy");
    setBlogExcerpt("");
    setBlogContent("");
    setBlogTags("Chapter One, Exam Strategy");
    setBlogLayout("AUTO_AI");
    setBlogStatus("PUBLISHED");
    setBlogSeoTitle("");
    setBlogSeoDesc("");
    setBlogPhotos([]);
  };

  const editBlog = (b: BlogRecord) => {
    setEditingBlogId(b.id);
    setBlogTitle(b.title);
    setBlogCategory(b.category);
    setBlogExcerpt(b.excerpt);
    setBlogContent(b.contentMarkdown);
    try {
      const parsed = JSON.parse(b.tagsJson || "[]");
      setBlogTags(Array.isArray(parsed) ? parsed.join(", ") : "");
    } catch {
      setBlogTags("");
    }
    setBlogLayout(b.galleryLayout || "AUTO_AI");
    setBlogStatus(b.status);
    setBlogSeoTitle(b.seoTitle || "");
    setBlogSeoDesc(b.seoDescription || "");
    setBlogPhotos(b.photos || []);
  };

  const handleAiSeoAssist = async () => {
    const res = await fetch("/api/admin/ai-layout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "CONTENT_SEO",
        kind: "BLOG",
        title: blogTitle,
        bodyText: blogContent,
      }),
    });
    const data = await res.json();
    if (data.seo) {
      setBlogExcerpt(data.seo.excerpt);
      setBlogSeoTitle(data.seo.seoTitle);
      setBlogSeoDesc(data.seo.seoDescription);
      setBlogTags(data.seo.tags.join(", "));
      notify("AI generated Excerpt, Tags & SEO Metadata!");
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingBlogId || undefined,
        title: blogTitle,
        category: blogCategory,
        excerpt: blogExcerpt,
        contentMarkdown: blogContent,
        tags: blogTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        galleryLayout: blogLayout,
        status: blogStatus,
        seoTitle: blogSeoTitle || null,
        seoDescription: blogSeoDesc || null,
        photos: blogPhotos,
      };
      const res = await fetch("/api/admin/blogs", {
        method: editingBlogId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json();
        notify(`Error: ${d.error}`);
        return;
      }
      notify(editingBlogId ? "Blog post & gallery updated!" : "Blog post published!");
      resetBlogForm();
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm("Delete this blog post permanently?")) return;
    await fetch(`/api/admin/blogs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (editingBlogId === id) resetBlogForm();
    notify("Blog post deleted.");
    await loadData();
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{statusMessage}</span>
        </div>
      )}

      {mode === "SERVICES" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Services List (Left 5 Cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-classroom-forest" />
                <span>Published Services ({services.length})</span>
              </h3>
              <button
                type="button"
                onClick={resetServiceForm}
                className="px-2.5 py-1.5 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-classroom-sageInk">Loading services...</p>
            ) : (
              <div className="space-y-3">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      editingServiceId === svc.id
                        ? "bg-classroom-mint border-classroom-forest"
                        : "bg-classroom-cream border-classroom-birchBorder"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-classroom-forest border border-classroom-mintBorder font-bold">
                            {svc.category}
                          </span>
                          <span className="text-[10px] font-mono text-classroom-sageInk">
                            {svc.photos?.length || 0} photos
                          </span>
                        </div>
                        <h4 className="font-serif text-sm font-bold text-classroom-forestDark">
                          {svc.title}
                        </h4>
                        <p className="text-xs font-mono font-bold text-emerald-700">
                          {svc.priceLabel} / {svc.billingCycle}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => editService(svc)}
                          className="p-1.5 rounded-lg bg-white border border-classroom-mintBorder text-classroom-forest hover:border-classroom-forest"
                          title="Edit Service"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteService(svc.id)}
                          className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                          title="Delete Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Service Editor Form (Right 7 Cols) */}
          <form
            onSubmit={handleSaveService}
            className="lg:col-span-7 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-classroom-mintBorder pb-3">
              <h3 className="font-serif text-xl font-bold text-classroom-forestDark">
                {editingServiceId ? "Edit Service & Photos" : "Add New Service"}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewGallery(!previewGallery)}
                className="text-xs text-classroom-forest font-bold hover:underline flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{previewGallery ? "Hide AI Gallery Preview" : "Preview AI Gallery"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Service Title</label>
                <input
                  type="text"
                  required
                  value={svcTitle}
                  onChange={(e) => setSvcTitle(e.target.value)}
                  placeholder="e.g. 24x7 Silent Study Room"
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>

              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Category</label>
                <select
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="STUDY_SPACE">Self-Study Space</option>
                  <option value="COACHING">Tuition & Coaching</option>
                  <option value="MENTORSHIP">Personal Mentorship</option>
                  <option value="LOCKER">Lockers & Add-Ons</option>
                  <option value="OTHER">Other Service</option>
                </select>
              </div>

              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Price Label (NPR)</label>
                <input
                  type="text"
                  required
                  value={svcPrice}
                  onChange={(e) => setSvcPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>

              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">AI Photo Gallery Mode</label>
                <select
                  value={svcLayout}
                  onChange={(e) => setSvcLayout(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="AUTO_AI">Auto-Adjust with AI (Recommended)</option>
                  <option value="SPLIT">Editorial Split</option>
                  <option value="BENTO">Bento Grid</option>
                  <option value="CAROUSEL">Filmstrip + Lightbox</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-classroom-sageInk font-semibold mb-1">Short Summary</label>
              <input
                type="text"
                required
                value={svcSummary}
                onChange={(e) => setSvcSummary(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="text-xs">
              <label className="block text-classroom-sageInk font-semibold mb-1">Full Description</label>
              <textarea
                rows={3}
                required
                value={svcDesc}
                onChange={(e) => setSvcDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">
                  Features (One per line)
                </label>
                <textarea
                  rows={3}
                  value={svcFeatures}
                  onChange={(e) => setSvcFeatures(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">
                  WhatsApp Inquiry Pre-fill Message
                </label>
                <textarea
                  rows={3}
                  value={svcWhatsapp}
                  onChange={(e) => setSvcWhatsapp(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <MultiPhotoUploader
              photos={svcPhotos}
              onChange={setSvcPhotos}
              folder="services"
            />

            {previewGallery && svcPhotos.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-classroom-mintBorder">
                <GalleryRenderer
                  photos={svcPhotos}
                  layoutPreference={svcLayout}
                  titleFallback={svcTitle || "Service Gallery"}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-classroom-mintBorder">
              <div className="flex items-center gap-4 text-xs text-classroom-bodyInk">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={svcFeatured}
                    onChange={(e) => setSvcFeatured(e.target.checked)}
                  />
                  <span>Featured on Home</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={svcPublished}
                    onChange={(e) => setSvcPublished(e.target.checked)}
                  />
                  <span>Published</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase tracking-wider"
              >
                {saving
                  ? "Saving..."
                  : editingServiceId
                  ? "Update Service & Gallery"
                  : "Publish Service"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Blogs List (Left 5 Cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
                <FileText className="w-4 h-4 text-classroom-forest" />
                <span>Blog Articles ({blogs.length})</span>
              </h3>
              <button
                type="button"
                onClick={resetBlogForm}
                className="px-2.5 py-1.5 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Write Blog</span>
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-classroom-sageInk">Loading articles...</p>
            ) : (
              <div className="space-y-3">
                {blogs.map((b) => (
                  <div
                    key={b.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      editingBlogId === b.id
                        ? "bg-classroom-mint border-classroom-forest"
                        : "bg-classroom-cream border-classroom-birchBorder"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-classroom-forest border border-classroom-mintBorder font-bold">
                            {b.status}
                          </span>
                          <span className="text-[10px] font-mono text-classroom-sageInk">
                            {b.photos?.length || 0} photos • {b.readingMinutes}m read
                          </span>
                        </div>
                        <h4 className="font-serif text-sm font-bold text-classroom-forestDark line-clamp-2">
                          {b.title}
                        </h4>
                        <p className="text-[11px] text-classroom-sageInk">{b.category}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => editBlog(b)}
                          className="p-1.5 rounded-lg bg-white border border-classroom-mintBorder text-classroom-forest hover:border-classroom-forest"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(b.id)}
                          className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Blog Editor Form (Right 7 Cols) */}
          <form
            onSubmit={handleSaveBlog}
            className="lg:col-span-7 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-classroom-mintBorder pb-3">
              <h3 className="font-serif text-xl font-bold text-classroom-forestDark">
                {editingBlogId ? "Edit Blog Post & Photos" : "Publish New Blog Article"}
              </h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAiSeoAssist}
                  className="px-2.5 py-1 rounded-lg bg-classroom-mint border border-classroom-mintBorder text-classroom-forest text-xs font-bold flex items-center gap-1.5 hover:bg-classroom-mintDeep"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Auto-Excerpt & SEO</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewGallery(!previewGallery)}
                  className="text-xs text-classroom-sageInk hover:text-classroom-forestDark flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Gallery</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-classroom-sageInk font-semibold mb-1">Article Headline</label>
                <input
                  type="text"
                  required
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)}
                  placeholder="e.g. Lok Sewa 2083 Preparation Blueprint"
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={blogCategory}
                  onChange={(e) => setBlogCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-classroom-sageInk font-semibold mb-1">Excerpt / Lead Paragraph</label>
              <textarea
                rows={2}
                required
                value={blogExcerpt}
                onChange={(e) => setBlogExcerpt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="text-xs">
              <label className="block text-classroom-sageInk font-semibold mb-1">
                Article Body (Markdown supported: ### headings, **bold**, - bullets)
              </label>
              <textarea
                rows={6}
                required
                value={blogContent}
                onChange={(e) => setBlogContent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono text-[11px]"
              />
            </div>

            <MultiPhotoUploader
              photos={blogPhotos}
              onChange={setBlogPhotos}
              folder="blogs"
            />

            {previewGallery && blogPhotos.length > 0 && (
              <div className="p-4 rounded-xl bg-white border border-classroom-mintBorder">
                <GalleryRenderer
                  photos={blogPhotos}
                  layoutPreference={blogLayout}
                  titleFallback={blogTitle || "Blog Photo Essay"}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={blogTags}
                  onChange={(e) => setBlogTags(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">AI Gallery Layout</label>
                <select
                  value={blogLayout}
                  onChange={(e) => setBlogLayout(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="AUTO_AI">Auto-Adjust with AI</option>
                  <option value="EDITORIAL_SPLIT">Editorial Split</option>
                  <option value="MASONRY">Bento / Masonry</option>
                  <option value="FILMSTRIP">Filmstrip + Lightbox</option>
                </select>
              </div>
              <div>
                <label className="block text-classroom-sageInk font-semibold mb-1">Publish Status</label>
                <select
                  value={blogStatus}
                  onChange={(e) =>
                    setBlogStatus(e.target.value as "DRAFT" | "SCHEDULED" | "PUBLISHED")
                  }
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="PUBLISHED">Published Live</option>
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                type="text"
                value={blogSeoTitle}
                onChange={(e) => setBlogSeoTitle(e.target.value)}
                placeholder="SEO Meta Title (optional)"
                className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <input
                type="text"
                value={blogSeoDesc}
                onChange={(e) => setBlogSeoDesc(e.target.value)}
                placeholder="SEO Meta Description (optional)"
                className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="flex justify-end pt-2 border-t border-classroom-mintBorder">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs uppercase tracking-wider"
              >
                {saving
                  ? "Saving..."
                  : editingBlogId
                  ? "Update Blog & Photos"
                  : "Publish Blog Post"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
