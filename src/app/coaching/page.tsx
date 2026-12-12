"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { RecordedLecture } from "@/lib/types";
import DrmVideoPlayer from "@/components/DrmVideoPlayer";
import {
  Lock,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  BookOpen,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ApiBatch {
  id: string;
  title: string;
  targetExam: string;
  instructor: { name: string; title: string; avatar: string };
  mode: string;
  totalStudents: number;
  monthlyFee: number;
  thumbnail: string;
  schedule: string;
  isEnrolled: boolean;
}

interface ApiRecording {
  id: string;
  batchId: string;
  title: string;
  subject: string;
  durationLabel: string;
  recordedDate: string;
  streamUrl: string;
  allowOfflineSave: boolean;
  hasNotesAttached: boolean;
  notesTitle?: string | null;
}

export default function CoachingPage() {
  const [batches, setBatches] = useState<ApiBatch[]>([]);
  const [recordings, setRecordings] = useState<ApiRecording[]>([]);
  const [activeLecture, setActiveLecture] = useState<RecordedLecture | null>(null);
  const [viewer, setViewer] = useState<{ name: string; phone?: string | null } | null>(null);
  const [enrollNotice, setEnrollNotice] = useState<string | null>(null);

  const loadCoaching = useCallback(async () => {
    const res = await fetch("/api/coaching");
    const data = await res.json();
    if (Array.isArray(data.batches)) setBatches(data.batches);
    if (Array.isArray(data.recordings)) {
      setRecordings(data.recordings);
      if (!activeLecture && data.recordings[0]) {
        const r = data.recordings[0];
        setActiveLecture({
          id: r.id,
          batchId: r.batchId,
          title: r.title,
          subject: r.subject,
          duration: r.durationLabel,
          date: r.recordedDate,
          videoUrl: r.streamUrl,
          allowOfflineSave: r.allowOfflineSave,
          hasNotesAttached: r.hasNotesAttached,
          notesTitle: r.notesTitle || undefined,
        });
      }
    }
    if (data.user) setViewer(data.user);
  }, [activeLecture]);

  useEffect(() => {
    loadCoaching();
  }, [loadCoaching]);

  const handleEnroll = async (batch: ApiBatch) => {
    setEnrollNotice(null);
    const res = await fetch("/api/coaching", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId: batch.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setEnrollNotice(data.error || "Please sign in first to join this batch.");
      return;
    }
    setEnrollNotice(`Joined ${batch.title}! Full recorded vault & notes unlocked.`);
    await loadCoaching();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oxford-900 border border-brass-400/30 text-xs font-mono text-brass-300">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Online & Offline Tuition • Protected Video Vault</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-100">
          Hybrid Coaching & Protected Lectures
        </h1>
        <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
          Attend physical tuition classes at our campus or watch protected video classes inside the portal with dynamic watermarks and in-app offline watch-later cache.
        </p>
      </div>

      {enrollNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {enrollNotice}
          </span>
          <Link href="/portal" className="font-bold underline shrink-0">
            My Portal →
          </Link>
        </div>
      )}

      {activeLecture && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <DrmVideoPlayer
              lecture={activeLecture}
              studentName={viewer?.name || "Chapter One Scholar"}
              studentPhone={viewer?.phone || "+977 9841234567"}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Dynamic Watermark
                </span>
                <p className="text-[11px] text-slate-400">
                  Your phone & name drift across the screen to deter screen capture.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-amber-400" />
                  No Outside Downloads
                </span>
                <p className="text-[11px] text-slate-400">
                  Direct downloads, print shortcuts, and tab-switch capture are blocked.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  In-App Watch Later
                </span>
                <p className="text-[11px] text-slate-400">
                  Save encrypted chunks inside the website for offline study.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-5 shadow-xl space-y-3">
            <div className="border-b border-oxford-800 pb-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
                Lecture Vault ({recordings.length})
              </span>
              <h3 className="font-serif text-lg font-bold text-slate-100">
                Select Class Recording
              </h3>
            </div>

            <div className="space-y-2.5">
              {recordings.map((lec) => {
                const isActive = activeLecture.id === lec.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    onClick={() =>
                      setActiveLecture({
                        id: lec.id,
                        batchId: lec.batchId,
                        title: lec.title,
                        subject: lec.subject,
                        duration: lec.durationLabel,
                        date: lec.recordedDate,
                        videoUrl: lec.streamUrl,
                        allowOfflineSave: lec.allowOfflineSave,
                        hasNotesAttached: lec.hasNotesAttached,
                        notesTitle: lec.notesTitle || undefined,
                      })
                    }
                    className={`w-full p-3 rounded-xl text-left border transition-all ${
                      isActive
                        ? "bg-oxford-800 border-brass-400/50"
                        : "bg-oxford-950/60 border-oxford-800 hover:border-oxford-700"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                      <span className="text-brass-400 font-semibold">{lec.subject}</span>
                      <span>{lec.durationLabel}</span>
                    </div>
                    <h4 className="font-serif text-xs font-bold text-slate-100 line-clamp-2">
                      {lec.title}
                    </h4>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tuition Batches */}
      <section className="space-y-6 pt-8 border-t border-oxford-800">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Classroom & Online Tuition
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Active Coaching Batches
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {batches.map((batch) => (
            <div
              key={batch.id}
              className="rounded-2xl bg-oxford-900/80 border border-oxford-800 overflow-hidden shadow-lg flex flex-col sm:flex-row"
            >
              <div className="relative sm:w-48 aspect-video sm:aspect-auto shrink-0">
                <img
                  src={batch.thumbnail}
                  alt={batch.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-mono text-brass-300 font-semibold">
                    {batch.targetExam}
                  </span>
                  <h3 className="font-serif text-base font-bold text-slate-100 mt-0.5">
                    {batch.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    {batch.schedule} • {batch.instructor.name}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-oxford-800">
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    Rs. {batch.monthlyFee.toLocaleString()}/mo
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        "9779800000001",
                        `Namaste Chapter One! I want admission details for: ${batch.title}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Inquire</span>
                    </a>
                    {!batch.isEnrolled && (
                      <button
                        type="button"
                        onClick={() => handleEnroll(batch)}
                        className="px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase"
                      >
                        Join Preview
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
