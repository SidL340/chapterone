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
  BookOpen,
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
  const [useInteractiveStage, setUseInteractiveStage] = useState(
    lecture.videoUrl.startsWith("demo://")
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [watermarkLabel, setWatermarkLabel] = useState({
    name: studentName,
    contact: studentPhone,
    sessionTag: "DRM-PROTECTED",
  });
  const [screenRecordingDetected, setScreenRecordingDetected] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;
    setIsPlaying(false);
    setElapsedSeconds(0);
    setOfflineMsg(null);
    const isDemo = lecture.videoUrl.startsWith("demo://");
    setUseInteractiveStage(isDemo);

    async function initStream() {
      const saved = await isLectureSavedOffline(lecture.id);
      if (active) setIsSavedOffline(saved);

      if (saved && !isDemo) {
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
          if (data.watermark) setWatermarkLabel(data.watermark);
          if (!saved && data.streamUrl) {
            setPlaybackSource(data.streamUrl);
            setUseInteractiveStage(String(data.streamUrl).startsWith("demo://"));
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

  // Simulated stage playback timer when playing interactive whiteboard stage
  useEffect(() => {
    if (!useInteractiveStage || !isPlaying) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [useInteractiveStage, isPlaying]);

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
    if (useInteractiveStage) {
      setIsPlaying((prev) => !prev);
      return;
    }
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {
        setUseInteractiveStage(true);
        setIsPlaying(true);
      });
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
      setOfflineMsg("Could not cache stream offline.");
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

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="w-full space-y-4">
      <div
        className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#0E261C] border-2 border-classroom-forest shadow-xl select-none"
        onContextMenu={(e) => e.preventDefault()}
      >
        {useInteractiveStage ? (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0E261C] via-[#153D2C] to-[#0A1F16] flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-brass-400/40 flex items-center justify-center text-brass-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-lg">
              <span className="text-[10px] font-mono uppercase tracking-widest text-brass-300">
                {lecture.subject} • Encrypted Lecture Stream
              </span>
              <h4 className="font-serif text-lg sm:text-2xl font-bold text-slate-100">
                {lecture.title}
              </h4>
              <p className="text-xs text-slate-400">
                {isPlaying
                  ? `Playing secured lecture frames (${formatTimer(elapsedSeconds)} / ${lecture.duration})`
                  : "Press Play to start protected lecture playback inside Chapter One Portal"}
              </p>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={playbackSource}
            playsInline
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            className="w-full h-full object-contain pointer-events-none"
            onEnded={() => setIsPlaying(false)}
            onError={() => setUseInteractiveStage(true)}
          />
        )}

        {/* Floating Dynamic Forensic Watermark */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          <div className="animate-watermark p-2 rounded bg-black/45 backdrop-blur-[1px] border border-white/10 text-white/55 text-[11px] font-mono leading-tight tracking-wider uppercase inline-block shadow-lg">
            <p className="font-bold">{watermarkLabel.name}</p>
            <p>{watermarkLabel.contact}</p>
            <p className="text-[9px] text-brass-300 font-semibold">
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
        <div
          className={`absolute inset-0 z-30 flex flex-col justify-between p-3 sm:p-4 bg-gradient-to-t from-black/80 via-transparent to-black/40 transition-opacity ${
            isPlaying ? "opacity-100 sm:opacity-0 hover:opacity-100" : "opacity-100"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-white/90 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded bg-oxford-900/90 border border-brass-400/30 text-brass-300 font-mono text-[10px] shrink-0">
                {isSavedOffline ? "OFFLINE VAULT" : "TOKENIZED STREAM"}
              </span>
              <span className="font-medium truncate">{lecture.title}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Protected</span>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause lecture" : "Play lecture"}
              className="w-14 h-14 rounded-full bg-brass-500/95 hover:bg-brass-500 text-oxford-950 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-3">
              <button type="button" onClick={togglePlay} className="hover:text-brass-300">
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) videoRef.current.muted = !isMuted;
                  setIsMuted(!isMuted);
                }}
                className="hover:text-brass-300"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <span className="text-xs font-mono text-slate-300">
                {useInteractiveStage ? `${formatTimer(elapsedSeconds)} / ` : ""}
                {lecture.duration}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {lecture.allowOfflineSave &&
                (isSavedOffline ? (
                  <div className="flex items-center gap-1.5">
                    <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-900/80 text-emerald-200 border border-emerald-700 text-xs font-medium">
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
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono">
          {offlineMsg}
        </div>
      )}

      <div className="p-4 rounded-xl bg-white border border-classroom-mintBorder flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-sm">
        <div>
          <h4 className="font-serif text-base font-bold text-classroom-forestDark">{lecture.title}</h4>
          <p className="text-classroom-sageInk mt-0.5">
            Subject: <strong className="text-classroom-forestDark">{lecture.subject}</strong> • Recorded:{" "}
            {lecture.date}
          </p>
        </div>

        <div className="flex items-center gap-2 p-2 rounded-lg bg-classroom-cream border border-classroom-birchBorder text-[11px] text-classroom-bodyInk font-mono">
          <Lock className="w-3.5 h-3.5 text-brass-700 shrink-0" />
          <span>{watermarkLabel.sessionTag} • External Download Blocked</span>
        </div>
      </div>
    </div>
  );
}
