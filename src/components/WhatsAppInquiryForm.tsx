"use client";

import { useState } from "react";
import { MessageCircle, CheckCircle2, Send, ExternalLink, AlertCircle } from "lucide-react";

export interface WhatsAppInquiryFormProps {
  defaultVertical?: "STUDY_SPACE" | "COACHING" | "COMBO" | "GENERAL";
  serviceId?: string;
  serviceTitle?: string;
  branchId?: string;
  sourcePage?: string;
  compact?: boolean;
}

export default function WhatsAppInquiryForm({
  defaultVertical = "GENERAL",
  serviceId,
  serviceTitle,
  branchId,
  sourcePage = "/inquiry",
  compact = false,
}: WhatsAppInquiryFormProps) {
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [vertical, setVertical] = useState(defaultVertical);
  const [targetExam, setTargetExam] = useState("");
  const [preferredMode, setPreferredMode] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          phone,
          email,
          branchId: branchId || null,
          serviceId: serviceId || null,
          vertical,
          targetExam,
          preferredMode,
          message,
          sourcePage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit inquiry");
        return;
      }
      setSubmittedWhatsappUrl(data.whatsappUrl);
    } catch {
      setError("Network error while submitting inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedWhatsappUrl) {
    return (
      <div className="p-6 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-4 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="font-serif text-xl font-bold text-classroom-forestDark">
            Inquiry Recorded!
          </h4>
          <p className="text-xs text-classroom-bodyInk max-w-md mx-auto">
            Your details have been saved in Chapter One&apos;s admissions desk. Click below to start your pre-filled WhatsApp chat immediately.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={submittedWhatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open Chat on WhatsApp Now</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              setSubmittedWhatsappUrl(null);
              setMessage("");
            }}
            className="px-4 py-2.5 rounded-xl bg-white border border-classroom-mintBorder text-xs text-classroom-forest font-semibold hover:bg-classroom-mint"
          >
            Send Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {serviceTitle && (
        <div className="p-3 rounded-lg bg-classroom-mint border border-classroom-mintBorder text-classroom-forest font-mono font-bold text-[11px]">
          Inquiring About: <strong>{serviceTitle}</strong>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? "" : "sm:grid-cols-2"} gap-3`}>
        <div>
          <label className="block text-classroom-forestDark font-semibold mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Sandip Adhikari"
            className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/70 focus:outline-none focus:border-classroom-forest"
          />
        </div>

        <div>
          <label className="block text-classroom-forestDark font-semibold mb-1">
            WhatsApp / Phone Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+977 9841234567"
            className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark font-mono placeholder-classroom-sageInk/70 focus:outline-none focus:border-classroom-forest"
          />
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">Interested In</label>
            <select
              value={vertical}
              onChange={(e) => setVertical(e.target.value as typeof vertical)}
              className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark"
            >
              <option value="STUDY_SPACE">Self-Study Room / Desk</option>
              <option value="COACHING">Tuition / Coaching Batch</option>
              <option value="COMBO">Study Desk + Coaching Combo</option>
              <option value="GENERAL">General Inquiry</option>
            </select>
          </div>

          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">Target Exam</label>
            <input
              type="text"
              value={targetExam}
              onChange={(e) => setTargetExam(e.target.value)}
              placeholder="Lok Sewa / CEE / IOE / +2"
              className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/70"
            />
          </div>

          <div>
            <label className="block text-classroom-forestDark font-semibold mb-1">Email (Optional)</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2.5 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/70"
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-classroom-forestDark font-semibold mb-1">
          Preferred Shift or Course Questions
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your preferred study shift, coaching batch, or questions..."
          className="w-full px-3 py-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-classroom-forestDark placeholder-classroom-sageInk/70 focus:outline-none focus:border-classroom-forest"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all"
      >
        <MessageCircle className="w-4 h-4" />
        <span>
          {submitting ? "Connecting..." : "Save Inquiry & Connect on WhatsApp"}
        </span>
        <Send className="w-3.5 h-3.5" />
      </button>
    </form>
  );
}
