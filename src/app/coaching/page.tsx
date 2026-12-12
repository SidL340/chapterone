"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { RecordedLecture } from "@/lib/types";
import DrmVideoPlayer from "@/components/DrmVideoPlayer";
import {
  Video,
  Radio,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface ApiBatch {
  id: string;
  title: string;
  targetExam: string;
  instructor: { name: string; title: string; avatar: string };
  mode: string;
  nextLiveClass: {
    title: string;
    startTime: string;
    durationMinutes: number;
    isLiveNow: boolean;
  };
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
  const [zoomModalBatch, setZoomModalBatch] = useState<ApiBatch | null>(null);
  const [zoomSession, setZoomSession] = useState<{
    signature: string;
    meetingNumber: string;
    userName: string;
    watermark: string;
    mode: string;
  } | null>(null);
  const [zoomError, setZoomError] = useState<string | null>(null);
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

  const handleLaunchZoom = async (batch: ApiBatch) => {
    setZoomError(null);
    setZoomSession(null);
    setZoomModalBatch(batch);

    const res = await fetch("/api/coaching/zoom-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId: batch.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setZoomError(data.error || "Enrollment required to launch live Zoom session.");
      return;
    }
    setZoomSession(data);
  };

  const handleEnroll = async (batch: ApiBatch) => {
    setEnrollNotice(null);
    const res = await fetch("/api/coaching", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId: batch.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setEnrollNotice(data.error || "Please sign in first to enroll.");
      return;
    }
    setEnrollNotice(`Enrolled in ${batch.title}! Live Zoom & DRM access unlocked.`);
    await loadCoaching();
  };

  const liveBatch = batches.find((b) => b.nextLiveClass.isLiveNow) || batches[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/30 text-xs font-mono text-rose-300">
          <Radio className="w-3.5 h-3.5 animate-pulse text-rose-500" />
          <span>In-Browser Zoom SDK • Tokenized DRM & Offline Vault</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Hybrid Tuition & Live Masterclasses
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Attend live interactive Zoom sessions inside your domain without exposed passcodes. Recorded classes include dynamic student watermarking, capture blocking, and origin-locked offline caching.
        </p>
      </div>

      {enrollNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-xs flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {enrollNotice}
          </span>
          <Link href="/portal" className="font-bold underline">
            Go to Portal →
          </Link>
        </div>
      )}

      {liveBatch && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-rose-950/80 via-oxford-900 to-oxford-900 border border-rose-700/60 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-[10px] font-mono font-bold uppercase text-white animate-pulse">
                {liveBatch.nextLiveClass.isLiveNow ? "Live Now" : "Next Session"}
              </span>
              <span className="text-xs text-rose-300 font-mono">{liveBatch.title}</span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
              {liveBatch.nextLiveClass.title}
            </h3>
            <p className="text-xs text-slate-300">
              Instructor: <strong>{liveBatch.instructor.name}</strong> •{" "}
              {liveBatch.nextLiveClass.startTime}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleLaunchZoom(liveBatch)}
            className="px-6 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 shrink-0"
          >
            <Video className="w-4 h-4" />
            <span>Launch In-Page Zoom Class</span>
          </button>
        </div>
      )}

      {activeLecture && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div>
              <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
                DRM Encrypted Player
              </span>
              <h3 className="font-serif text-2xl font-bold text-slate-100 mt-1">
                {activeLecture.title}
              </h3>
            </div>

            <DrmVideoPlayer
              lecture={activeLecture}
              studentName={viewer?.name || "Chapter One Scholar"}
              studentPhone={viewer?.phone || "+977 9841234567"}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-oxford-800 text-xs">
              <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Forensic Watermarking
                </span>
                <p className="text-[11px] text-slate-400">
                  Your registered phone & name float across every frame continuously.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-amber-400" />
                  Anti-Capture Guardrails
                </span>
                <p className="text-[11px] text-slate-400">
                  Right-click, PrintScreen, and tab-switch pause/blank protections active.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  Encrypted Offline Save
                </span>
                <p className="text-[11px] text-slate-400">
                  Saved into origin-locked IndexedDB storage—cannot be exported externally.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-4">
            <div className="border-b border-oxford-800 pb-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
                Course Archive ({recordings.length})
              </span>
              <h4 className="font-serif text-lg font-bold text-slate-100 mt-1">
                Recorded Masterclasses
              </h4>
            </div>

            <div className="space-y-3">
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
                    className={`w-full p-3.5 rounded-xl text-left border transition-all ${
                      isActive
                        ? "bg-oxford-800 border-brass-400/50 shadow-md"
                        : "bg-oxford-950/60 border-oxford-800/80 hover:border-oxford-700 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span className="text-brass-400 font-semibold">{lec.subject}</span>
                      <span>{lec.durationLabel}</span>
                    </div>
                    <h5 className="font-serif text-xs font-bold text-slate-100 line-clamp-2">
                      {lec.title}
                    </h5>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                      <span>{lec.recordedDate}</span>
                      {lec.hasNotesAttached && (
                        <span className="text-brass-300 font-semibold">Notes Attached</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Active Batches */}
      <section className="space-y-8 pt-10 border-t border-oxford-800">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Academy Enrollment
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Live & Hybrid Coaching Batches (NPR)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <div
              key={batch.id}
              className="rounded-2xl bg-oxford-900/80 border border-oxford-800 overflow-hidden shadow-xl flex flex-col justify-between"
            >
              <div className="relative aspect-video w-full">
                <img
                  src={batch.thumbnail}
                  alt={batch.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-oxford-950/80 text-[10px] font-mono text-brass-300 border border-oxford-800">
                  {batch.targetExam}
                </span>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-serif text-base font-bold text-slate-100">
                    {batch.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 font-mono">{batch.schedule}</p>

                  <div className="flex items-center gap-3 mt-4 pt-3 border-t border-oxford-800">
                    <img
                      src={batch.instructor.avatar}
                      alt={batch.instructor.name}
                      className="w-9 h-9 rounded-full object-cover border border-oxford-700"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-slate-200">{batch.instructor.name}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {batch.instructor.title}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-oxford-800 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Monthly Fee</p>
                    <p className="text-base font-mono font-bold text-slate-100">
                      Rs. {batch.monthlyFee.toLocaleString()}
                      <span className="text-xs font-normal text-slate-400">/mo</span>
                    </p>
                  </div>

                  {batch.isEnrolled ? (
                    <button
                      type="button"
                      onClick={() => handleLaunchZoom(batch)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider"
                    >
                      Join Live Zoom
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnroll(batch)}
                      className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider"
                    >
                      Enroll Batch
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Embedded Zoom Web SDK Container Modal */}
      {zoomModalBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-oxford-950/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl rounded-2xl bg-oxford-900 border border-oxford-700 shadow-2xl overflow-hidden flex flex-col min-h-[540px]">
            <div className="p-4 bg-oxford-950 border-b border-oxford-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-slate-100">
                    Zoom Web SDK Container: {zoomModalBatch.title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Server-Signed JWT Session • Passwords Isolated on Server
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setZoomModalBatch(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-oxford-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 bg-black relative flex flex-col items-center justify-center text-center p-8 select-none">
              {zoomError ? (
                <div className="max-w-md space-y-4">
                  <AlertCircle className="w-12 h-12 mx-auto text-rose-400" />
                  <h3 className="font-serif text-xl font-bold text-white">
                    Access Restricted
                  </h3>
                  <p className="text-xs text-slate-300">{zoomError}</p>
                  <div className="flex justify-center gap-3">
                    <Link
                      href="/login?next=/coaching"
                      className="px-4 py-2 rounded-lg bg-brass-500 text-oxford-950 font-bold text-xs uppercase"
                    >
                      Sign In
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        const target = zoomModalBatch;
                        setZoomModalBatch(null);
                        handleEnroll(target);
                      }}
                      className="px-4 py-2 rounded-lg bg-oxford-800 border border-oxford-700 text-white text-xs font-semibold"
                    >
                      Enroll Now
                    </button>
                  </div>
                </div>
              ) : zoomSession ? (
                <>
                  <div className="absolute top-6 right-6 p-2 rounded bg-black/50 border border-white/10 text-white/45 text-xs font-mono">
                    {zoomSession.watermark}
                  </div>
                  <div className="space-y-4 max-w-md">
                    <div className="w-16 h-16 mx-auto rounded-full bg-oxford-800 border border-rose-500 flex items-center justify-center text-rose-500 animate-pulse">
                      <Radio className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      Zoom Web SDK Ready
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Signed in as <strong>{zoomSession.userName}</strong>. Server issued short-lived signature ({zoomSession.mode}) for Meeting #{zoomSession.meetingNumber}.
                    </p>
                    <div className="p-2.5 rounded-lg bg-oxford-900 border border-oxford-800 text-[10px] font-mono text-emerald-400 truncate">
                      JWT Signature Verified • Recording Disabled for Attendees
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-400 font-mono">
                  Generating server-signed Zoom Web SDK credentials...
                </p>
              )}
            </div>

            <div className="p-4 bg-oxford-950 border-t border-oxford-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Anti-Leak Session Protection Enabled
              </span>
              <button
                type="button"
                onClick={() => setZoomModalBatch(null)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                Leave Class
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
