"use client";

import { useState, useEffect, useCallback } from "react";
import { RecordedLecture } from "@/lib/types";
import DrmVideoPlayer from "@/components/DrmVideoPlayer";
import {
  Lock,
  ShieldCheck,
  Sparkles,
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      <div className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-classroom-forest text-white text-xs font-mono">
          <BookOpen className="w-3.5 h-3.5 text-brass-300" />
          <span>Classroom &amp; Protected Video Revision • Satdobato</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-classroom-forestDark">
          Tuition &amp; Protected Revision Lectures
        </h1>
        <p className="text-xs sm:text-base text-classroom-bodyInk leading-relaxed">
          Attend physical tuition classes (Class 6 to Bachelor, +2 NEB Physics &amp; Math, Entrance Prep) at our Satdobato campus or revise recorded sessions inside the portal with dynamic watermarks and in-app Watch Later cache.
        </p>
      </div>

      {activeLecture && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <DrmVideoPlayer
              lecture={activeLecture}
              studentName={viewer?.name || "Chapter One Scholar"}
              studentPhone={viewer?.phone || "+977 9765012316"}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-classroom-mintBorder shadow-sm space-y-1">
                <span className="font-bold text-classroom-forestDark flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Dynamic Watermark
                </span>
                <p className="text-[11px] text-classroom-sageInk">
                  Your phone &amp; name drift across the screen to deter screen capture.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-classroom-mintBorder shadow-sm space-y-1">
                <span className="font-bold text-classroom-forestDark flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-brass-600" />
                  No Outside Downloads
                </span>
                <p className="text-[11px] text-classroom-sageInk">
                  Direct downloads, print shortcuts, and tab-switch capture are blocked.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-classroom-mintBorder shadow-sm space-y-1">
                <span className="font-bold text-classroom-forestDark flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-classroom-forest" />
                  In-App Watch Later
                </span>
                <p className="text-[11px] text-classroom-sageInk">
                  Save encrypted chunks inside the website for offline study.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-white border-2 border-classroom-mintBorder p-5 shadow-md space-y-3">
            <div className="border-b border-classroom-mintBorder pb-2.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-brass-700 font-bold">
                Lecture Vault ({recordings.length})
              </span>
              <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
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
                        ? "bg-classroom-mint border-classroom-forest shadow-sm"
                        : "bg-classroom-cream border-classroom-birchBorder hover:border-classroom-forest/50"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-classroom-sageInk mb-1">
                      <span className="text-brass-700 font-bold">{lec.subject}</span>
                      <span>{lec.durationLabel}</span>
                    </div>
                    <h4 className="font-serif text-xs font-bold text-classroom-forestDark line-clamp-2">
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
      <section className="space-y-6 pt-8 border-t-2 border-classroom-mintBorder">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-700">
            Classroom &amp; Hybrid Tuition
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-classroom-forestDark mt-1">
            Active Tuition &amp; Entrance Programs
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {batches.map((batch) => (
            <div
              key={batch.id}
              className="rounded-2xl bg-white border-2 border-classroom-mintBorder overflow-hidden shadow-md flex flex-col xl:flex-row"
            >
              <div className="relative xl:w-48 aspect-video xl:aspect-auto shrink-0 bg-classroom-forestDark">
                <img
                  src={batch.thumbnail}
                  alt={batch.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[10px] font-mono text-brass-700 font-bold">
                    {batch.targetExam}
                  </span>
                  <h3 className="font-serif text-base font-bold text-classroom-forestDark mt-0.5">
                    {batch.title}
                  </h3>
                  <p className="text-[11px] text-classroom-sageInk font-mono mt-1">
                    {batch.schedule} • {batch.instructor.name}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-classroom-mintBorder">
                  <span className="font-mono text-sm font-bold text-emerald-700">
                    Rs. {batch.monthlyFee.toLocaleString()}/mo
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        "9779765012316",
                        `Namaste Chapter One Satdobato! I want admission details for: ${batch.title}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Inquire on WhatsApp</span>
                    </a>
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
