"use client";

import { useState } from "react";
import { MOCK_COACHING_BATCHES, MOCK_RECORDED_LECTURES } from "@/lib/mock-data";
import { CoachingBatch, RecordedLecture } from "@/lib/types";
import DrmVideoPlayer from "@/components/DrmVideoPlayer";
import { 
  GraduationCap, 
  Video, 
  Radio, 
  Lock, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Users, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  X
} from "lucide-react";

export default function CoachingPage() {
  const [selectedBatch, setSelectedBatch] = useState<CoachingBatch>(MOCK_COACHING_BATCHES[0]);
  const [activeLecture, setActiveLecture] = useState<RecordedLecture>(MOCK_RECORDED_LECTURES[0]);
  const [zoomModalOpen, setZoomModalOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-16">
      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/30 text-xs font-mono text-rose-300">
          <Radio className="w-3.5 h-3.5 animate-pulse text-rose-500" />
          <span>Live In-Browser Zoom SDK • DRM Secured Lectures</span>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-slate-100">
          Hybrid Tuition & Live Masterclasses
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Attend live interactive sessions directly inside your browser without external links.
          All recorded masterclasses feature adaptive bitrate streaming and personal forensic watermarking.
        </p>
      </div>

      {/* Live Zoom Class Highlight Banner */}
      {selectedBatch.nextLiveClass.isLiveNow && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-rose-950/80 via-oxford-900 to-oxford-900 border border-rose-700/60 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-[10px] font-mono font-bold uppercase text-white animate-pulse">
                🔴 Broadcasting Now
              </span>
              <span className="text-xs text-rose-300 font-mono">
                {selectedBatch.title}
              </span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
              {selectedBatch.nextLiveClass.title}
            </h3>
            <p className="text-xs text-slate-300">
              Instructor: <strong>{selectedBatch.instructor.name}</strong> • Live Student Q&A Enabled
            </p>
          </div>

          <button
            onClick={() => setZoomModalOpen(true)}
            className="px-6 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 flex items-center gap-2 shrink-0 transition-transform hover:scale-105"
          >
            <Video className="w-4 h-4" />
            <span>Launch In-Page Zoom Class</span>
          </button>
        </div>
      )}

      {/* Main DRM Player & Lecture Archive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 Cols: Custom DRM Player */}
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
            studentName="Aman Sharma"
            studentPhone="+91 98765 43210"
          />

          {/* Security Features Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-oxford-800 text-xs">
            <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Forensic Watermarking
              </span>
              <p className="text-[11px] text-slate-400">
                Your registered mobile number and name float across the video canvas at all times.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-amber-400" />
                Anti-Screen Record
              </span>
              <p className="text-[11px] text-slate-400">
                Browser print, screenshot shortcuts, and window-blur automatically blank video feed.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-oxford-900 border border-oxford-800 space-y-1">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-400" />
                Encrypted Offline Save
              </span>
              <p className="text-[11px] text-slate-400">
                Save chunks inside IndexedDB sandboxed cache to watch without mobile internet.
              </p>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Lecture Archive Playlist */}
        <div className="lg:col-span-4 rounded-2xl bg-oxford-900 border border-oxford-800 p-6 shadow-xl space-y-4">
          <div className="border-b border-oxford-800 pb-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-brass-400 font-bold">
              Course Archive
            </span>
            <h4 className="font-serif text-lg font-bold text-slate-100 mt-1">
              Recorded Masterclasses
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Available exclusively to enrolled students
            </p>
          </div>

          <div className="space-y-3">
            {MOCK_RECORDED_LECTURES.map((lec) => {
              const isActive = activeLecture.id === lec.id;

              return (
                <button
                  key={lec.id}
                  onClick={() => setActiveLecture(lec)}
                  className={`w-full p-3.5 rounded-xl text-left border transition-all ${
                    isActive
                      ? "bg-oxford-800 border-brass-400/50 shadow-md"
                      : "bg-oxford-950/60 border-oxford-800/80 hover:border-oxford-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span className="text-brass-400 font-semibold">{lec.subject}</span>
                    <span>{lec.duration}</span>
                  </div>
                  <h5 className="font-serif text-xs font-bold text-slate-100 line-clamp-2">
                    {lec.title}
                  </h5>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2">
                    <span>Recorded: {lec.date}</span>
                    {lec.hasNotesAttached && (
                      <span className="text-brass-300 font-semibold">PDF Attached</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Available Batches Grid */}
      <section className="space-y-8 pt-10 border-t border-oxford-800">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-400">
            Academy Enrollment
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Active Batches & Faculty
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_COACHING_BATCHES.map((batch) => {
            return (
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
                    <p className="text-xs text-slate-400 mt-1 font-mono">
                      {batch.schedule}
                    </p>

                    {/* Instructor profile */}
                    <div className="flex items-center gap-3 mt-4 pt-3 border-t border-oxford-800">
                      <img
                        src={batch.instructor.avatar}
                        alt={batch.instructor.name}
                        className="w-9 h-9 rounded-full object-cover border border-oxford-700"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-slate-200">{batch.instructor.name}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{batch.instructor.title}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-oxford-800 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase">Monthly Tuition</p>
                      <p className="text-base font-mono font-bold text-slate-100">
                        ₹{batch.monthlyFee}
                        <span className="text-xs font-normal text-slate-400">/mo</span>
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedBatch(batch);
                        setZoomModalOpen(true);
                      }}
                      className="px-4 py-2 rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      Join Batch
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Embedded Zoom Web SDK Sandbox Modal */}
      {zoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-oxford-950/90 backdrop-blur-md">
          <div className="relative w-full max-w-5xl rounded-2xl bg-oxford-900 border border-oxford-700 shadow-2xl overflow-hidden flex flex-col h-[85vh]">
            {/* Modal Header */}
            <div className="p-4 bg-oxford-950 border-b border-oxford-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-slate-100">
                    Zoom Web SDK Container: {selectedBatch.title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Secured In-Page Session • Meeting Credentials Encrypted
                  </p>
                </div>
              </div>

              <button
                onClick={() => setZoomModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-oxford-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated Live Zoom Web SDK Component View */}
            <div className="flex-1 bg-black relative flex flex-col items-center justify-center text-center p-8 select-none">
              {/* Dynamic Watermark on Zoom */}
              <div className="absolute top-8 right-8 p-2 rounded bg-black/50 border border-white/10 text-white/40 text-xs font-mono">
                STUDENT: AMAN SHARMA • +91 98765 43210
              </div>

              <div className="space-y-4 max-w-md">
                <div className="w-16 h-16 mx-auto rounded-full bg-oxford-800 border border-rose-500 flex items-center justify-center text-rose-500 animate-pulse">
                  <Radio className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-white">
                  Live Stream Connected
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You are participating in Chapter One’s official Zoom Web SDK meeting. Passcodes and meeting URLs are isolated on the server.
                </p>
                <div className="p-3 rounded-lg bg-oxford-900/80 border border-oxford-800 text-xs text-emerald-400 font-mono">
                  Microphone: Muted by Host • Camera: Active • Chat: Enabled
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="p-4 bg-oxford-950 border-t border-oxford-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                End-to-End Encrypted Live Masterclass
              </span>
              <button
                onClick={() => setZoomModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                Leave Meeting
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
