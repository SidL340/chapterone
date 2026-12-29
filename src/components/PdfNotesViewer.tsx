"use client";

import { useState } from "react";
import { StudyResource } from "@/lib/types";
import { 
  FileText, 
  Download, 
  Lock, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Search,
  EyeOff,
  CheckCircle2
} from "lucide-react";

interface PdfNotesViewerProps {
  resource: StudyResource;
  studentName?: string;
  studentPhone?: string;
}

export default function PdfNotesViewer({
  resource,
  studentName = "Chapter One Scholar",
  studentPhone = "+977 9841234567",
}: PdfNotesViewerProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const totalPages = resource.pagesCount;

  const handleDownloadPdf = async () => {
    setDownloadError(null);
    const res = await fetch(`/api/resources/${encodeURIComponent(resource.id)}/download`);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setDownloadError(data.error || "Sign in required to download premium batch notes.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${resource.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="w-full rounded-2xl bg-white border-2 border-classroom-mintBorder shadow-lg overflow-hidden space-y-0">
      {/* Viewer Toolbar */}
      <div className="p-4 bg-classroom-forest text-white border-b border-classroom-forestDark flex flex-wrap items-center justify-between gap-4 select-none">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/10 border border-white/20 text-brass-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
              {resource.title}
            </h4>
            <p className="text-[11px] text-[#D8E7DF]">
              Exam: <strong className="text-white">{resource.exam}</strong> • Subject: {resource.subject} • {resource.fileSize}
            </p>
          </div>
        </div>

        {/* Controls: Page Stepper & Zoom */}
        <div className="flex items-center gap-3 text-xs">
          {/* Page Stepper */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-white/10 border border-white/20">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="p-1 rounded text-white/80 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-white px-2">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              className="p-1 rounded text-white/80 hover:text-white disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom controls */}
          <div className="hidden sm:flex items-center gap-1 p-1 rounded-lg bg-white/10 border border-white/20 text-white/80">
            <button
              onClick={() => setZoomLevel(Math.max(75, zoomLevel - 15))}
              className="p-1 hover:text-white"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono px-1 text-white">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(Math.min(150, zoomLevel + 15))}
              className="p-1 hover:text-white"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Download Action */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-400 hover:bg-brass-500 text-classroom-forestDark font-bold text-xs uppercase tracking-wider transition-all"
          >
            {downloadSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-classroom-forestDark" />
                <span>Stamped!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download Stamped PDF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {downloadError && (
        <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs font-medium">
          {downloadError}
        </div>
      )}

      {/* Protected Reading Canvas */}
      <div 
        className="p-6 sm:p-10 bg-classroom-cream min-h-[460px] flex items-center justify-center select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Rendered Document Page */}
        <div 
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top center" }}
          className="relative w-full max-w-2xl aspect-[1/1.414] rounded-lg bg-parchment-50 text-slate-900 shadow-2xl p-8 sm:p-12 border border-slate-300 transition-transform duration-200 overflow-hidden"
        >
          {/* Dynamic Stamped Watermark Header */}
          <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-[10px] font-mono text-slate-600 border-b border-slate-200/80 pb-1">
            <span>CHAPTER ONE SECURE ACADEMIC VAULT</span>
            <span>LICENSED TO: {studentName.toUpperCase()} ({studentPhone})</span>
          </div>

          {/* Diagonal Semi-Transparent Body Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.14] rotate-[-25deg] select-none">
            <div className="text-center">
              <p className="text-3xl font-serif font-black tracking-widest text-slate-800">
                CHAPTER ONE
              </p>
              <p className="text-xs font-mono font-bold tracking-wider text-slate-700">
                {studentPhone} • DO NOT REDISTRIBUTE
              </p>
            </div>
          </div>

          {/* Document Content Simulation */}
          <div className="space-y-4 pt-4 text-xs leading-relaxed text-slate-800">
            <div className="border-b border-slate-300 pb-2">
              <h3 className="font-serif text-lg font-bold text-slate-950">
                {resource.title}
              </h3>
              <p className="text-[11px] font-sans text-slate-500">
                Chapter 4: Advanced Concepts & High-Yield Examination Theorems
              </p>
            </div>

            <p>
              <strong>1. Fundamental Principles & Governing Equations:</strong> The primary objective
              of this chapter is to synthesize key previous year questions (PYQs) into actionable
              revision memory anchors. Every equation derived below has appeared at least twice
              in the past decade of examinations.
            </p>

            <div className="p-3 rounded bg-amber-50/70 border border-amber-200 text-slate-900 font-mono text-[11px]">
              ∮ E · dA = Q_enc / ε₀  and  ∇ × B = μ₀J + μ₀ε₀(∂E/∂t)
            </div>

            <p>
              <strong>2. Key Exam Strategy & Common Pitfalls:</strong> Most students miscalculate
              boundary layer conditions when transitioning across dielectric mediums. Remember that
              tangential electric field components remain continuous across neutral boundaries.
            </p>

            <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-700">
              <li>Always verify unit dimensional balance before finalizing numeric options.</li>
              <li>Hand-drawn circuit schematics require ground node referencing.</li>
              <li>Refer to Section 4.3 for solved 2024 and 2025 question variations.</li>
            </ul>
          </div>

          {/* Stamped Watermark Footer */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] font-mono text-slate-600 border-t border-slate-200/80 pt-1">
            <span>Page {currentPage} of {totalPages}</span>
            <span>Digitally Fingerprinted Document • Chapter One Vault</span>
          </div>
        </div>
      </div>

      {/* Security notice footer */}
      <div className="p-3 bg-classroom-mint border-t border-classroom-mintBorder flex items-center justify-between text-[11px] text-classroom-bodyInk">
        <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Copy &amp; Print Disabled (Client Protection Active)</span>
        </span>
        <span className="text-classroom-sageInk">
          Stamping Engine: Chapter One Vault PDF-Lib
        </span>
      </div>
    </div>
  );
}
