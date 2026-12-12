"use client";

import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  ShieldAlert,
  Lock,
  CheckCircle2,
  Loader2,
  Trash2,
} from "lucide-react";
import { RecordedLecture } from "@/lib/types";
import {
  getOfflineLectureBlobUrl,
  isLectureSavedOffline,
  removeOfflineLecture,
  saveLectureOffline,
} from "@/lib/offline-vault";

interface DrmVideoPlayerProps {
  lecture: RecordedLecture;
  studentName?: string;
  studentPhone?: string;
}

export default function DrmVideoPlayer({
  lecture,
  studentName = "Chapter One Scholar",
  studentPhone = "+977 9841234567",
}: DrmVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSavedOffline, setIsSavedOffline] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [playbackSource, setPlaybackSource] = useState(lecture.videoUrl);
  const [watermarkLabel, setWatermarkLabel] = useState({
    name: studentName,
    contact: studentPhone,
    sessionTag: "DRM-PROTECTED",
  });
  const [screenRecordingDetected, setScreenRecordingDetected] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Fetch tokenized playback + check IndexedDB offline cache
  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;
    setIsPlaying(false);
    setOfflineMsg(null);

    async function initStream() {
      const saved = await isLectureSavedOffline(lecture.id);
      if (active) setIsSavedOffline(saved);

      if (saved) {
        const blobUrl = await getOfflineLectureBlobUrl(lecture.id);
        if (blobUrl && active) {
          createdBlobUrl = blobUrl;
          setPlaybackSource(blobUrl);
        }
      } else if (active) {
        setPlaybackSource(lecture.videoUrl);
      }

      try {
        const res = await fetch(
          `/api/coaching/stream-token?lectureId=${encodeURIComponent(lecture.id)}`
        );
        if (res.ok && active) {
          const data = await res.json();
          if (data.watermark) {
            setWatermarkLabel(data.watermark);
          }
          if (!saved && data.streamUrl) {
            setPlaybackSource(data.streamUrl);
          }
        }
      } catch {
        // Offline playback uses IndexedDB blob cleanly
      }
    }

    initStream();
    return () => {
      active = false;
      if (createdBlobUrl) URL.revokeObjectURL(createdBlobUrl);
    };
  }, [lecture.id, lecture.videoUrl]);

  // Anti-Piracy Event Listeners: Tab Switch, Blur & Capture Shortcuts
  useEffect(() => {
    const handleBlur = () => {
      if (isPlaying) {
        setIsPlaying(false);
        if (videoRef.current) videoRef.current.pause();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "PrintScreen" ||
        (e.ctrlKey && ["p", "s", "u"].includes(e.key.toLowerCase())) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        setScreenRecordingDetected(true);
        if (videoRef.current) videoRef.current.pause();
        setIsPlaying(false);
        setTimeout(() => setScreenRecordingDetected(false), 3500);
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
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSaveOffline = async () => {
    setSavingOffline(true);
    setOfflineMsg(null);
    try {
      await saveLectureOffline({
        id: lecture.id,
        title: lecture.title,
        videoUrl: lecture.videoUrl,
        ttlDays: 7,
      });
      setIsSavedOffline(true);
      setOfflineMsg("Saved inside origin-locked IndexedDB vault (valid 7 days).");
    } catch {
      setOfflineMsg("Could not cache stream offline (check network/CORS).");
    } finally {
      setSavingOffline(false);
    }
  };

  const handleRemoveOffline = async () => {
    await removeOfflineLecture(lecture.id);
    setIsSavedOffline(false);
    setPlaybackSource(lecture.videoUrl);
    setOfflineMsg("Removed from local app offline cache.");
  };

  return (
    <div className="w-full space-y-4">
      <div
        className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-oxford-800 shadow-2xl select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        <video
          ref={videoRef}
          src={playbackSource}
          playsInline
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          className="w-full h-full object-contain pointer-events-none"
          onEnded={() => setIsPlaying(false)}
        />

        {/* Floating Dynamic Forensic Watermark */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          <div className="animate-watermark p-2 rounded bg-black/40 backdrop-blur-[1px] border border-white/10 text-white/50 text-[11px] font-mono leading-tight tracking-wider uppercase inline-block shadow-lg">
            <p className="font-bold">{watermarkLabel.name}</p>
            <p>{watermarkLabel.contact}</p>
            <p className="text-[9px] text-brass-300/70 font-semibold">
              {watermarkLabel.sessionTag} • CHAPTER ONE
            </p>
          </div>
        </div>

        {/* Capture Interception Overlay */}
        {screenRecordingDetected && (
          <div className="absolute inset-0 z-40 bg-black/95 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <ShieldAlert className="w-12 h-12 text-rose-500 animate-bounce" />
            <h4 className="text-lg font-bold text-slate-100">
              Screenshot / Export Blocked
            </h4>
            <p className="text-xs text-slate-400 max-w-sm">
              Capture shortcuts and external saving are restricted. Your identity watermark is embedded on every frame.
            </p>
          </div>
        )}

        {/* Controls Overlay */}
        <div className="absolute inset-0 z-30 flex flex-col justify-between p-4 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-100 sm:opacity-0 hover:opacity-100 transition-opacity">
          <div className="flex items-center justify-between text-xs text-white/90">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-oxford-900/80 border border-brass-400/30 text-brass-300 font-mono text-[10px]">
                {isSavedOffline ? "OFFLINE VAULT" : "TOKENIZED STREAM"}
              </span>
              <span className="font-medium truncate max-w-[240px] sm:max-w-md">
                {lecture.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Protected</span>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={togglePlay}
              className="w-14 h-14 rounded-full bg-brass-500/90 hover:bg-brass-500 text-oxford-950 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 text-white">
            <div className="flex items-center gap-3">
              <button type="button" onClick={togglePlay} className="hover:text-brass-300">
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.muted = !isMuted;
                    setIsMuted(!isMuted);
                  }
                }}
                className="hover:text-brass-300"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <span className="text-xs font-mono text-slate-300">{lecture.duration}</span>
            </div>

            <div className="flex items-center gap-2">
              {lecture.allowOfflineSave &&
                (isSavedOffline ? (
                  <div className="flex items-center gap-1.5">
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-900/70 text-emerald-300 border border-emerald-700 text-xs font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Saved Offline</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveOffline}
                      className="p-1.5 rounded bg-rose-950/70 border border-rose-700/50 text-rose-300 hover:text-white"
                      title="Remove offline copy"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveOffline}
                    disabled={savingOffline}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-oxford-800/90 hover:bg-oxford-700 text-slate-200 border border-oxford-700 text-xs font-medium"
                  >
                    {savingOffline ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-brass-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-brass-400" />
                    )}
                    <span>{savingOffline ? "Caching..." : "Save to Watch Later"}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>

      {offlineMsg && (
        <div className="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 text-xs font-mono">
          {offlineMsg}
        </div>
      )}

      <div className="p-4 rounded-xl bg-oxford-900/80 border border-oxford-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div>
          <h4 className="font-serif text-base font-bold text-slate-100">{lecture.title}</h4>
          <p className="text-slate-400 mt-0.5">
            Subject: <strong className="text-slate-200">{lecture.subject}</strong> • Recorded:{" "}
            {lecture.date}
          </p>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-lg bg-oxford-950 border border-oxford-800 text-[11px] text-slate-400 font-mono">
          <Lock className="w-3.5 h-3.5 text-brass-400 shrink-0" />
          <span>{watermarkLabel.sessionTag} • External Download Blocked</span>
        </div>
      </div>
    </div>
  );
}
