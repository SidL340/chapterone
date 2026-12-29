"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Megaphone,
  Share2,
  MapPin,
  Users,
  Trash2,
  Plus,
  CheckCircle2,
  MessageCircle,
  ExternalLink,
  Pencil,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface OfferItem {
  id: string;
  title: string;
  subtitle?: string | null;
  badgeText?: string | null;
  bannerImageUrl?: string | null;
  ctaLabel: string;
  ctaUrl: string;
  whatsappPrefillText?: string | null;
  type: "SPLASH_MODAL" | "TOP_TICKER" | "OFFER_CARD";
  priority: number;
  isActive: boolean;
  expiresAt?: string | null;
}

interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  followerCountText?: string | null;
  isActive: boolean;
}

interface SocialShowcaseItem {
  id: string;
  platform: string;
  title: string;
  postUrl: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  publishedLabel?: string | null;
  isActive: boolean;
}

interface BranchItem {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  whatsappNumber: string;
  email?: string | null;
  googleMapsEmbedUrl?: string | null;
  googleMapsPlaceUrl?: string | null;
  openingHours: string;
  isPrimary: boolean;
  isActive: boolean;
}

interface InquiryItem {
  id: string;
  studentName: string;
  phone: string;
  email?: string | null;
  vertical: string;
  targetExam?: string | null;
  message?: string | null;
  status: string;
  whatsappSent: boolean;
  createdAt: string;
}

interface TestimonialItem {
  id: string;
  studentName: string;
  examAndRank: string;
  quote: string;
  vertical: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export default function SiteGrowthCms({
  section,
}: {
  section: "OFFERS" | "SOCIAL" | "MAPS" | "CRM";
}) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Offers State
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [offerTitle, setOfferTitle] = useState("");
  const [offerSubtitle, setOfferSubtitle] = useState("");
  const [offerBadge, setOfferBadge] = useState("LIMITED NOTICE");
  const [offerBanner, setOfferBanner] = useState("");
  const [offerCtaLabel, setOfferCtaLabel] = useState("Claim via WhatsApp");
  const [offerCtaUrl, setOfferCtaUrl] = useState("/offers");
  const [offerWaText, setOfferWaText] = useState(
    "Namaste Chapter One! I want to inquire about this offer."
  );
  const [offerType, setOfferType] = useState<"SPLASH_MODAL" | "TOP_TICKER" | "OFFER_CARD">(
    "SPLASH_MODAL"
  );
  const [offerExpiry, setOfferExpiry] = useState("");

  // Social State
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [showcaseItems, setShowcaseItems] = useState<SocialShowcaseItem[]>([]);
  const [socPlatform, setSocPlatform] = useState("YOUTUBE");
  const [socLabel, setSocLabel] = useState("");
  const [socHandle, setSocHandle] = useState("");
  const [socUrl, setSocUrl] = useState("");
  const [socFollowers, setSocFollowers] = useState("");

  const [scPlatform, setScPlatform] = useState("INSTAGRAM");
  const [scTitle, setScTitle] = useState("");
  const [scPostUrl, setScPostUrl] = useState("");
  const [scThumbUrl, setScThumbUrl] = useState("");
  const [scCaption, setScCaption] = useState("");
  const [scLabel, setScLabel] = useState("Featured Post");

  // Branches / Google Map State
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [editBranchId, setEditBranchId] = useState<string | null>(null);
  const [brName, setBrName] = useState("");
  const [brCity, setBrCity] = useState("Lalitpur");
  const [brAddress, setBrAddress] = useState("");
  const [brPhone, setBrPhone] = useState("01-5417111 • 9765012316");
  const [brWa, setBrWa] = useState("9779765012316");
  const [brEmbed, setBrEmbed] = useState("");
  const [brPlace, setBrPlace] = useState("");
  const [brHours, setBrHours] = useState("Open Daily 7:00 AM – 10:00 PM");
  const [brPrimary, setBrPrimary] = useState(false);

  // CRM & Org State
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [tName, setTName] = useState("");
  const [tRank, setTRank] = useState("");
  const [tQuote, setTQuote] = useState("");
  const [fQ, setFQ] = useState("");
  const [fA, setFA] = useState("");

  const loadSectionData = useCallback(async () => {
    if (section === "OFFERS") {
      const r = await fetch("/api/admin/offers");
      const d = await r.json();
      setOffers(d.offers || []);
    } else if (section === "SOCIAL") {
      const r = await fetch("/api/admin/social");
      const d = await r.json();
      setSocialLinks(d.links || []);
      setShowcaseItems(d.showcase || []);
    } else if (section === "MAPS") {
      const r = await fetch("/api/admin/branches");
      const d = await r.json();
      const list = (d.branches || []) as BranchItem[];
      setBranches(list);
      if (list.length > 0 && !editBranchId) {
        const primary = list.find((b) => b.isPrimary) || list[0];
        setEditBranchId(primary.id);
        setBrName(primary.name);
        setBrCity(primary.city);
        setBrAddress(primary.address);
        setBrPhone(primary.phone);
        setBrWa(primary.whatsappNumber);
        setBrEmbed(primary.googleMapsEmbedUrl || "");
        setBrPlace(primary.googleMapsPlaceUrl || "");
        setBrHours(primary.openingHours);
        setBrPrimary(primary.isPrimary);
      }
    } else if (section === "CRM") {
      const r = await fetch("/api/admin/org");
      const d = await r.json();
      setInquiries(d.inquiries || []);
      setTestimonials(d.testimonials || []);
      setFaqs(d.faqs || []);
    }
  }, [section, editBranchId]);

  useEffect(() => {
    loadSectionData();
  }, [loadSectionData]);

  // Handlers
  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: offerTitle,
        subtitle: offerSubtitle,
        badgeText: offerBadge,
        bannerImageUrl: offerBanner || null,
        ctaLabel: offerCtaLabel,
        ctaUrl: offerCtaUrl,
        whatsappPrefillText: offerWaText,
        type: offerType,
        expiresAt: offerExpiry || null,
        isActive: true,
      }),
    });
    if (res.ok) {
      setOfferTitle("");
      setOfferSubtitle("");
      setOfferBanner("");
      notify("Splash Notice / Offer published live!");
      loadSectionData();
    }
  };

  const handleToggleOffer = async (item: OfferItem) => {
    await fetch("/api/admin/offers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, isActive: !item.isActive }),
    });
    notify("Offer visibility toggled.");
    loadSectionData();
  };

  const handleDeleteOffer = async (id: string) => {
    await fetch(`/api/admin/offers?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    notify("Offer deleted.");
    loadSectionData();
  };

  const handleCreateSocialLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "LINK",
        platform: socPlatform,
        label: socLabel,
        handle: socHandle,
        url: socUrl,
        followerCountText: socFollowers,
        isFeaturedInShowcase: true,
        isActive: true,
      }),
    });
    if (res.ok) {
      setSocLabel("");
      setSocHandle("");
      setSocUrl("");
      setSocFollowers("");
      notify("Social media link added!");
      loadSectionData();
    }
  };

  const handleCreateShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/social", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "SHOWCASE",
        platform: scPlatform,
        title: scTitle,
        postUrl: scPostUrl,
        thumbnailUrl: scThumbUrl || null,
        caption: scCaption,
        publishedLabel: scLabel,
        isActive: true,
      }),
    });
    if (res.ok) {
      setScTitle("");
      setScPostUrl("");
      setScThumbUrl("");
      setScCaption("");
      notify("Social showcase post published!");
      loadSectionData();
    }
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/branches", {
      method: editBranchId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editBranchId || undefined,
        name: brName,
        city: brCity,
        address: brAddress,
        phone: brPhone,
        whatsappNumber: brWa,
        googleMapsEmbedUrl: brEmbed,
        googleMapsPlaceUrl: brPlace,
        openingHours: brHours,
        isPrimary: brPrimary,
        isActive: true,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      notify(`Error: ${d.error}`);
      return;
    }
    notify("Campus branch & Google Map updated!");
    loadSectionData();
  };

  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    await fetch("/api/admin/org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "INQUIRY", id, status }),
    });
    notify(`Inquiry marked ${status}`);
    loadSectionData();
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 1. SPLASH NOTICES & OFFERS */}
      {section === "OFFERS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-classroom-forest" />
              <span>Active Splash Popups, Tickers & Offers ({offers.length})</span>
            </h3>

            <div className="space-y-3">
              {offers.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-xl bg-classroom-cream border border-classroom-birchBorder space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-classroom-mint text-classroom-forest font-mono font-bold text-[10px]">
                          {o.type}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                            o.isActive
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold"
                              : "bg-white text-classroom-sageInk border border-classroom-mintBorder"
                          }`}
                        >
                          {o.isActive ? "ACTIVE" : "PAUSED"}
                        </span>
                      </div>
                      <h4 className="font-serif text-sm font-bold text-classroom-forestDark mt-1.5">
                        {o.title}
                      </h4>
                      {o.subtitle && <p className="text-classroom-sageInk mt-0.5">{o.subtitle}</p>}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleOffer(o)}
                        className="px-2 py-1 rounded bg-classroom-mint hover:bg-classroom-mintDeep text-classroom-forest font-semibold text-[11px]"
                      >
                        {o.isActive ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOffer(o.id)}
                        className="p-1.5 rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateOffer}
            className="lg:col-span-6 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4 text-xs"
          >
            <h3 className="font-serif text-xl font-bold text-classroom-forestDark border-b border-classroom-mintBorder pb-3">
              Publish Splash Notice or Promotional Offer
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-classroom-sageInk mb-1">Display Format</label>
                <select
                  value={offerType}
                  onChange={(e) =>
                    setOfferType(
                      e.target.value as "SPLASH_MODAL" | "TOP_TICKER" | "OFFER_CARD"
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="SPLASH_MODAL">Popup Splash Modal (On Visit)</option>
                  <option value="TOP_TICKER">Sticky Top Notice Bar</option>
                  <option value="OFFER_CARD">Offers Hub Banner Card</option>
                </select>
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">Badge Label</label>
                <input
                  type="text"
                  value={offerBadge}
                  onChange={(e) => setOfferBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div>
              <label className="block text-classroom-sageInk mb-1">Notice / Offer Headline</label>
              <input
                type="text"
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="e.g. Magh Intake 20% Scholarship on 24/7 Desks"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div>
              <label className="block text-classroom-sageInk mb-1">Subtitle / Details</label>
              <textarea
                rows={2}
                value={offerSubtitle}
                onChange={(e) => setOfferSubtitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-classroom-sageInk mb-1">Banner Image URL (Optional)</label>
                <input
                  type="url"
                  value={offerBanner}
                  onChange={(e) => setOfferBanner(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={offerExpiry}
                  onChange={(e) => setOfferExpiry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-classroom-sageInk mb-1">Button Label</label>
                <input
                  type="text"
                  value={offerCtaLabel}
                  onChange={(e) => setOfferCtaLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">Target Page URL</label>
                <input
                  type="text"
                  value={offerCtaUrl}
                  onChange={(e) => setOfferCtaUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div>
              <label className="block text-classroom-sageInk mb-1">WhatsApp Pre-filled Message</label>
              <input
                type="text"
                value={offerWaText}
                onChange={(e) => setOfferWaText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider"
            >
              Publish Splash / Offer
            </button>
          </form>
        </div>
      )}

      {/* 2. SOCIAL MEDIA LINKS & SHOWCASE */}
      {section === "SOCIAL" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Social Profile Links */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-5">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
              <Share2 className="w-4 h-4 text-classroom-forest" />
              <span>Social Media Channels ({socialLinks.length})</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              {socialLinks.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-mono text-classroom-forest font-bold font-bold">
                      {s.platform}
                    </span>
                    <p className="font-bold text-classroom-forestDark">
                      {s.label} ({s.handle})
                    </p>
                    <p className="text-[11px] text-classroom-sageInk truncate max-w-xs">{s.url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/social?kind=LINK&id=${s.id}`, {
                        method: "DELETE",
                      });
                      notify("Social link removed.");
                      loadSectionData();
                    }}
                    className="p-1.5 rounded bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreateSocialLink} className="space-y-3 pt-4 border-t border-classroom-mintBorder text-xs">
              <h4 className="font-semibold text-classroom-forestDark">Add Social Channel Link</h4>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={socPlatform}
                  onChange={(e) => setSocPlatform(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="YOUTUBE">YouTube</option>
                  <option value="INSTAGRAM">Instagram</option>
                  <option value="FACEBOOK">Facebook</option>
                  <option value="TELEGRAM">Telegram</option>
                  <option value="WHATSAPP_CHANNEL">WhatsApp Channel</option>
                  <option value="LINKEDIN">LinkedIn</option>
                  <option value="X">X / Twitter</option>
                </select>
                <input
                  type="text"
                  required
                  value={socLabel}
                  onChange={(e) => setSocLabel(e.target.value)}
                  placeholder="Display Name"
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={socHandle}
                  onChange={(e) => setSocHandle(e.target.value)}
                  placeholder="@chapterone.nepal"
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <input
                  type="text"
                  value={socFollowers}
                  onChange={(e) => setSocFollowers(e.target.value)}
                  placeholder="e.g. 50K+ Followers"
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <input
                type="url"
                required
                value={socUrl}
                onChange={(e) => setSocUrl(e.target.value)}
                placeholder="https://instagram.com/chapterone.nepal"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase"
              >
                Add Social Link
              </button>
            </form>
          </div>

          {/* Social Showcase Feed Cards */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-5">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
              Social Media Showcase Highlights ({showcaseItems.length})
            </h3>

            <div className="space-y-2.5 text-xs">
              {showcaseItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-classroom-cream border border-classroom-birchBorder flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3">
                    {item.thumbnailUrl && (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-14 h-10 rounded object-cover"
                      />
                    )}
                    <div>
                      <span className="text-[10px] font-mono text-sky-400">
                        {item.platform} • {item.publishedLabel}
                      </span>
                      <p className="font-bold text-classroom-forestDark">{item.title}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/social?kind=SHOWCASE&id=${item.id}`, {
                        method: "DELETE",
                      });
                      notify("Showcase card deleted.");
                      loadSectionData();
                    }}
                    className="p-1.5 rounded bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreateShowcase} className="space-y-3 pt-4 border-t border-classroom-mintBorder text-xs">
              <h4 className="font-semibold text-classroom-forestDark">Add Showcase Highlight Card</h4>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={scPlatform}
                  onChange={(e) => setScPlatform(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                >
                  <option value="INSTAGRAM">Instagram Reel/Post</option>
                  <option value="YOUTUBE">YouTube Video</option>
                  <option value="FACEBOOK">Facebook Post</option>
                  <option value="TELEGRAM">Telegram Update</option>
                </select>
                <input
                  type="text"
                  value={scLabel}
                  onChange={(e) => setScLabel(e.target.value)}
                  placeholder="e.g. Reel • 40K views"
                  className="px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <input
                type="text"
                required
                value={scTitle}
                onChange={(e) => setScTitle(e.target.value)}
                placeholder="Post Title"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <input
                type="url"
                required
                value={scPostUrl}
                onChange={(e) => setScPostUrl(e.target.value)}
                placeholder="Post Link (https://...)"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <input
                type="url"
                value={scThumbUrl}
                onChange={(e) => setScThumbUrl(e.target.value)}
                placeholder="Thumbnail Image URL (https://...)"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <input
                type="text"
                value={scCaption}
                onChange={(e) => setScCaption(e.target.value)}
                placeholder="Short summary caption"
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase"
              >
                Add to Social Showcase
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. GOOGLE MAP & BRANCH CONFIGURATOR */}
      {section === "MAPS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
                <MapPin className="w-4 h-4 text-classroom-forest" />
                <span>Campuses & Map Embeds</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditBranchId(null);
                  setBrName("");
                  setBrAddress("");
                  setBrEmbed("");
                  setBrPlace("");
                  setBrPrimary(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Branch</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {branches.map((b) => (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-xl border ${
                    editBranchId === b.id
                      ? "bg-classroom-mint border-classroom-forest"
                      : "bg-classroom-cream border-classroom-birchBorder"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-classroom-forest font-bold">
                        {b.city} {b.isPrimary ? "• PRIMARY" : ""}
                      </span>
                      <h4 className="font-serif font-bold text-sm text-classroom-forestDark">
                        {b.name}
                      </h4>
                      <p className="text-classroom-sageInk mt-0.5">{b.address}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditBranchId(b.id);
                        setBrName(b.name);
                        setBrCity(b.city);
                        setBrAddress(b.address);
                        setBrPhone(b.phone);
                        setBrWa(b.whatsappNumber);
                        setBrEmbed(b.googleMapsEmbedUrl || "");
                        setBrPlace(b.googleMapsPlaceUrl || "");
                        setBrHours(b.openingHours);
                        setBrPrimary(b.isPrimary);
                      }}
                      className="p-1.5 rounded bg-white border border-classroom-mintBorder text-classroom-forest"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSaveBranch}
            className="lg:col-span-7 p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4 text-xs"
          >
            <h3 className="font-serif text-xl font-bold text-classroom-forestDark border-b border-classroom-mintBorder pb-3">
              {editBranchId ? "Update Campus & Google Map" : "Add New Campus Branch"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-classroom-sageInk mb-1">Campus Name</label>
                <input
                  type="text"
                  required
                  value={brName}
                  onChange={(e) => setBrName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">City</label>
                <input
                  type="text"
                  required
                  value={brCity}
                  onChange={(e) => setBrCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div>
              <label className="block text-classroom-sageInk mb-1">Full Address</label>
              <input
                type="text"
                required
                value={brAddress}
                onChange={(e) => setBrAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-classroom-sageInk mb-1">Phone</label>
                <input
                  type="text"
                  required
                  value={brPhone}
                  onChange={(e) => setBrPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">WhatsApp (Digits, e.g. 97798...)</label>
                <input
                  type="text"
                  required
                  value={brWa}
                  onChange={(e) => setBrWa(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono"
                />
              </div>
              <div>
                <label className="block text-classroom-sageInk mb-1">Opening Hours</label>
                <input
                  type="text"
                  value={brHours}
                  onChange={(e) => setBrHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
              </div>
            </div>

            <div>
              <label className="block text-classroom-sageInk mb-1">
                Google Maps Embed URL or Full &lt;iframe&gt; Code (Share → Embed a Map)
              </label>
              <textarea
                rows={2}
                value={brEmbed}
                onChange={(e) => setBrEmbed(e.target.value)}
                placeholder='Paste https://www.google.com/maps/embed?pb=... or full <iframe src="..."> snippet'
                className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono text-[11px]"
              />
            </div>

            {brEmbed && brEmbed.includes("https://") && (
              <div className="rounded-xl overflow-hidden border-2 border-classroom-mintBorder h-52 bg-classroom-mint">
                <iframe
                  title="Google Map Live Preview"
                  src={
                    brEmbed.match(/src=["'](https:\/\/[^"']+)["']/i)?.[1] || brEmbed
                  }
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-classroom-bodyInk font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={brPrimary}
                  onChange={(e) => setBrPrimary(e.target.checked)}
                />
                <span>Set as Primary Flagship Branch</span>
              </label>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase tracking-wider"
              >
                Save Google Map & Branch
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. INQUIRIES CRM & ORGANIZATIONAL CONTENT */}
      {section === "CRM" && (
        <div className="space-y-8">
          {/* WhatsApp Lead Inquiries Pipeline */}
          <div className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4">
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark flex items-center gap-2">
              <Users className="w-4 h-4 text-classroom-forest" />
              <span>Admissions & WhatsApp Inquiry Pipeline ({inquiries.length})</span>
            </h3>

            <div className="space-y-3 text-xs">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-xl bg-classroom-cream border border-classroom-birchBorder flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-classroom-forestDark text-sm">
                        {inq.studentName}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-classroom-mint text-classroom-forest font-mono font-bold text-[10px]">
                        {inq.vertical}
                      </span>
                      {inq.targetExam && (
                        <span className="text-[11px] text-classroom-sageInk">
                          • {inq.targetExam}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-classroom-bodyInk">
                      {inq.phone} {inq.email ? `• ${inq.email}` : ""}
                    </p>
                    {inq.message && (
                      <p className="text-classroom-sageInk italic">&ldquo;{inq.message}&rdquo;</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-classroom-birchBorder text-classroom-forestDark font-mono text-[11px]"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="VISIT_BOOKED">VISIT_BOOKED</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>

                    <a
                      href={buildWhatsAppUrl(
                        inq.phone,
                        `Namaste ${inq.studentName}! Thank you for inquiring at Chapter One regarding ${inq.vertical}. How can our admissions team help you today?`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Reply on WhatsApp</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials & FAQs Quick Managers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4 text-xs">
              <h4 className="font-serif text-base font-bold text-classroom-forestDark">
                Rankers & Testimonials ({testimonials.length})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-lg bg-classroom-cream border border-classroom-birchBorder flex justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-classroom-forestDark">
                        {t.studentName} — <span className="text-classroom-forest font-bold">{t.examAndRank}</span>
                      </p>
                      <p className="text-classroom-sageInk mt-0.5 line-clamp-2">{t.quote}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/org?entity=TESTIMONIAL&id=${t.id}`, {
                          method: "DELETE",
                        });
                        loadSectionData();
                      }}
                      className="text-rose-600 hover:text-rose-800 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-3 border-t border-classroom-mintBorder">
                <input
                  type="text"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="Student Name"
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <input
                  type="text"
                  value={tRank}
                  onChange={(e) => setTRank(e.target.value)}
                  placeholder="Exam & Rank (e.g. Lok Sewa Rank 12)"
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <textarea
                  rows={2}
                  value={tQuote}
                  onChange={(e) => setTQuote(e.target.value)}
                  placeholder="Student review quote..."
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!tName || !tQuote) return;
                    await fetch("/api/admin/org", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        entity: "TESTIMONIAL",
                        studentName: tName,
                        examAndRank: tRank || "Chapter One Scholar",
                        quote: tQuote,
                      }),
                    });
                    setTName("");
                    setTRank("");
                    setTQuote("");
                    notify("Testimonial added!");
                    loadSectionData();
                  }}
                  className="w-full py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase"
                >
                  Add Testimonial
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-sm space-y-4 text-xs">
              <h4 className="font-serif text-base font-bold text-classroom-forestDark">
                Organizational FAQs ({faqs.length})
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {faqs.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-lg bg-classroom-cream border border-classroom-birchBorder flex justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-classroom-forestDark">{f.question}</p>
                      <p className="text-classroom-sageInk mt-0.5 line-clamp-2">{f.answer}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/org?entity=FAQ&id=${f.id}`, {
                          method: "DELETE",
                        });
                        loadSectionData();
                      }}
                      className="text-rose-600 hover:text-rose-800 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-3 border-t border-classroom-mintBorder">
                <input
                  type="text"
                  value={fQ}
                  onChange={(e) => setFQ(e.target.value)}
                  placeholder="Question"
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <textarea
                  rows={2}
                  value={fA}
                  onChange={(e) => setFA(e.target.value)}
                  placeholder="Official answer..."
                  className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!fQ || !fA) return;
                    await fetch("/api/admin/org", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        entity: "FAQ",
                        question: fQ,
                        answer: fA,
                        category: "GENERAL",
                      }),
                    });
                    setFQ("");
                    setFA("");
                    notify("FAQ item added!");
                    loadSectionData();
                  }}
                  className="w-full py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white font-bold uppercase"
                >
                  Add FAQ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
