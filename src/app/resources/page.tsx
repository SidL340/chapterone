"use client";

import { useState, useEffect } from "react";
import { StudyResource } from "@/lib/types";
import PdfNotesViewer from "@/components/PdfNotesViewer";
import YouTubeFeed from "@/components/YouTubeFeed";
import ExamTimeline from "@/components/ExamTimeline";
import { FileText, Youtube, Calendar, Search, BookOpen } from "lucide-react";

export default function ResourcesPage() {
  const [activeTab, setActiveTab] = useState<"NOTES" | "YOUTUBE" | "EXAMS">("NOTES");
  const [notes, setNotes] = useState<StudyResource[]>([]);
  const [selectedResource, setSelectedResource] = useState<StudyResource | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewer, setViewer] = useState<{ name: string; phone?: string | null } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/resources").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ])
      .then(([resData, authData]) => {
        if (Array.isArray(resData.notes)) {
          setNotes(resData.notes);
          if (resData.notes[0]) setSelectedResource(resData.notes[0]);
        }
        if (authData?.user) setViewer(authData.user);
      })
      .catch(() => {});
  }, []);

  const filteredResources = notes.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.exam.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass-500/10 border border-brass-400/30 text-xs font-mono text-brass-300">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Chapter One Knowledge Base • Stamped Notes & Exams</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Study Materials, YouTube & Exam Hub
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Access handwritten Lok Sewa, CEE, and IOE notes with dynamic per-student watermarking, official YouTube marathons, and exam deadlines.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-oxford-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("NOTES")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "NOTES"
              ? "bg-brass-500 text-oxford-950 font-bold"
              : "text-slate-400 hover:text-white hover:bg-oxford-900"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Protected PDF Notes ({notes.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("YOUTUBE")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "YOUTUBE"
              ? "bg-rose-600 text-white font-bold"
              : "text-slate-400 hover:text-white hover:bg-oxford-900"
          }`}
        >
          <Youtube className="w-4 h-4" />
          <span>YouTube Channel & Marathons</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("EXAMS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "EXAMS"
              ? "bg-oxford-800 text-slate-100 border border-oxford-700 font-bold"
              : "text-slate-400 hover:text-white hover:bg-oxford-900"
          }`}
        >
          <Calendar className="w-4 h-4 text-brass-400" />
          <span>Exam Calendar & Alerts</span>
        </button>
      </div>

      {activeTab === "NOTES" && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl bg-oxford-900 border border-oxford-800">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by topic, exam (Lok Sewa, CEE, IOE) or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg bg-oxford-950 border border-oxford-700 text-slate-200 placeholder-slate-500"
              />
            </div>
            <div className="text-xs font-mono text-emerald-400">
              Server-Stamped Watermark Embedded Upon Download
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              {filteredResources.map((res) => {
                const isSelected = selectedResource?.id === res.id;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setSelectedResource(res)}
                    className={`w-full p-4 rounded-xl text-left border transition-all ${
                      isSelected
                        ? "bg-oxford-800 border-brass-400/50 shadow-md"
                        : "bg-oxford-900/60 border-oxford-800 hover:border-oxford-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span className="text-brass-300 font-semibold">{res.exam}</span>
                      <span className="text-slate-500">{res.fileSize}</span>
                    </div>
                    <h4 className="font-serif text-sm font-bold text-slate-100 line-clamp-2">
                      {res.title}
                    </h4>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-oxford-800/60">
                      <span>
                        {res.pagesCount} Pages • {res.downloadCount.toLocaleString()} downloads
                      </span>
                      {res.isFree ? (
                        <span className="text-emerald-400 font-semibold font-mono">
                          Free Download
                        </span>
                      ) : (
                        <span className="text-amber-400 font-semibold font-mono">
                          Login / Batch
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {selectedResource && (
                <PdfNotesViewer
                  resource={selectedResource}
                  studentName={viewer?.name || "Chapter One Scholar"}
                  studentPhone={viewer?.phone || "+977 9841234567"}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "YOUTUBE" && <YouTubeFeed />}
      {activeTab === "EXAMS" && <ExamTimeline />}
    </div>
  );
}
