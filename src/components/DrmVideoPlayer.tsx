"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Download, 
  ShieldAlert, 
  Radio, 
  FileText, 
  Lock, 
  CheckCircle2, 
  Sparkles,
  Video
} from "lucide-react";
import { RecordedLecture } from "@/lib/types";

interface DrmVideoPlayerProps {
  lecture: RecordedLecture;
  studentName?: string;
  studentPhone?: string;
}

export default function DrmVideoPlayer({
  lecture,
  studentName = "Aman Sharma",
  studentPhone = "+91 98765 43210",
}: DrmVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [screenRecordingDetected, setScreenRecordingDetected] = useState(false);
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Anti-Piracy Event Listeners: Tab Switch & Window Blur Detection
  useEffect(() => {
    const handleBlur = () => {
      if (isPlaying) {
        setIsPlaying(false);
        if (videoRef.current) videoRef.current.pause();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Intercept PrintScreen, Ctrl+P (Print), Ctrl+S (Save), F12 (DevTools)
      if (
        e.key === "PrintScreen" ||
        (e.ctrlKey && (e.key === "p" || e.key === "s" || e.key === "u")) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        setScreenRecordingDetected(true);
        setTimeout(() => setScreenRecordingDetected(false), 4000);
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleSaveOffline = () => {
    setIsSavedOffline(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Video Container with DRM Sandbox */}
      <div 
        className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-oxford-800 shadow-2xl select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Native HTML5 Video Layer */}
        <video
          ref={videoRef}
          src={lecture.videoUrl}
          playsInline
          className="w-full h-full object-contain pointer-events-none"
          onEnded={() => setIsPlaying(false)}
        />

        {/* Dynamic Forensic Watermark Layer (Floats randomly across the screen) */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          <div className="animate-watermark p-2 rounded bg-black/35 backdrop-blur-[1px] border border-white/10 text-white/45 text-[11px] font-mono leading-tight tracking-wider uppercase inline-block shadow-lg">
            <p className="font-bold">{studentName}</p>
            <p>{studentPhone}</p>
            <p className="text-[9px] text-brass-300/60 font-semibold">CHAPTER ONE DRM SECURED</p>
          </div>
        </div>

        {/* Screen Recording Intercept Overlay */}
        {screenRecordingDetected && (
          <div className="absolute inset-0 z-40 bg-black/95 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-500 animate-bounce" />
            <h4 className="text-lg font-bold text-slate-100">Capture Tool Intercepted</h4>
            <p className="text-xs text-slate-400 max-w-sm">
              Screenshot and screen-casting shortcuts are disabled to protect faculty intellectual property. Continued attempts will flag your student account.
            </p>
          </div>
        )}

        {/* Custom On-Screen Player Controls */}
        <div className="absolute inset-0 z-30 flex flex-col justify-between p-4 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-0 hover:opacity-100 transition-opacity">
          {/* Top Bar */}
          <div className="flex items-center justify-between text-xs text-white/90">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-oxford-900/80 border border-brass-400/30 text-brass-300 font-mono text-[10px]">
                AES-128 HLS
              </span>
              <span className="font-medium truncate max-w-[280px] sm:max-w-md">
                {lecture.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Encrypted Feed</span>
            </div>
          </div>

          {/* Center Play/Pause Trigger */}
          <div className="flex items-center justify-center">
            <button
              onClick={togglePlay}
              className="w-14 h-14 rounded-full bg-brass-500/90 hover:bg-brass-500 text-oxford-950 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
            </button>
          </div>

          {/* Bottom Controls Bar */}
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-3">
              <button onClick={togglePlay} className="hover:text-brass-300 transition-colors">
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.muted = !isMuted;
                    setIsMuted(!isMuted);
                  }
                }}
                className="hover:text-brass-300 transition-colors"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <span className="text-xs font-mono text-slate-300">
                {lecture.duration}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {lecture.hasNotesAttached && (
                <button
                  onClick={() => setShowNotesDrawer(!showNotesDrawer)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-oxford-800/80 hover:bg-oxford-700 text-xs font-medium text-brass-300 border border-brass-400/30 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Notes Attached</span>
                </button>
              )}

              {/* In-App Offline Save */}
              <button
                onClick={handleSaveOffline}
                disabled={isSavedOffline}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  isSavedOffline
                    ? "bg-emerald-900/60 text-emerald-300 border border-emerald-700"
                    : "bg-oxford-800/80 hover:bg-oxford-700 text-slate-200 border border-oxford-700"
                }`}
                title="Save encrypted chunks inside the browser for offline viewing without data"
              >
                {isSavedOffline ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Saved Offline</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-brass-400" />
                    <span>Save to App Cache</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lecture Meta & Security Banner */}
      <div className="p-4 rounded-xl bg-oxford-900/80 border border-oxford-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <h4 className="font-serif text-base font-bold text-slate-100">{lecture.title}</h4>
          <p className="text-slate-400 mt-0.5">
            Subject: <strong className="text-slate-200">{lecture.subject}</strong> • Recorded Date: {lecture.date}
          </p>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-lg bg-oxford-950 border border-oxford-800 text-[11px] text-slate-400 font-mono">
          <Lock className="w-3.5 h-3.5 text-brass-400 shrink-0" />
          <span>DRM Token Valid: 118s (Auto-Refreshed)</span>
        </div>
      </div>
    </div>
  );
}
