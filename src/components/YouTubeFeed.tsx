"use client";

import { useState } from "react";
import { YouTubeVideoItem } from "@/lib/types";
import { MOCK_YOUTUBE_VIDEOS } from "@/lib/mock-data";
import { 
  Youtube, 
  Play, 
  FileText, 
  Eye, 
  Clock, 
  ExternalLink, 
  Download, 
  Sparkles,
  CheckCircle2
} from "lucide-react";

export default function YouTubeFeed() {
  const [activeVideo, setActiveVideo] = useState<YouTubeVideoItem | null>(null);
  const [downloadedNotes, setDownloadedNotes] = useState<Record<string, boolean>>({});

  const handleDownloadNotes = (notesId: string) => {
    setDownloadedNotes((prev) => ({ ...prev, [notesId]: true }));
  };

  return (
    <div className="w-full space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-oxford-900 border border-oxford-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-500 shadow-lg shadow-rose-600/10">
            <Youtube className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-slate-100">
              Chapter One YouTube Official Broadcasts
            </h3>
            <p className="text-xs text-slate-400">
              Free daily marathons, PYQ breakdowns, and lecture-attached PDF notes
            </p>
          </div>
        </div>

        <a
          href="https://youtube.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-rose-600/20 transition-all"
        >
          <Youtube className="w-4 h-4" />
          <span>Subscribe (250K+)</span>
        </a>
      </div>

      {/* Video Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {MOCK_YOUTUBE_VIDEOS.map((video) => {
          return (
            <div
              key={video.id}
              className="rounded-2xl bg-oxford-900/80 border border-oxford-800 hover:border-oxford-700 overflow-hidden shadow-xl transition-all flex flex-col group"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                />

                {/* Duration Badge */}
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                  {video.duration}
                </span>

                {/* Category Pill */}
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-oxford-950/80 border border-oxford-800 text-[10px] font-medium text-brass-300">
                  {video.category}
                </span>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="font-serif text-sm font-bold text-slate-100 line-clamp-2 leading-snug">
                    {video.title}
                  </h4>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-mono">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-slate-400" />
                      {video.views}
                    </span>
                    <span>•</span>
                    <span>{video.publishedDate}</span>
                  </div>
                </div>

                {/* Attached Notes Download CTA */}
                {video.linkedNotesId && (
                  <div className="pt-2 border-t border-oxford-800">
                    {downloadedNotes[video.linkedNotesId] ? (
                      <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-800/40 text-emerald-300 text-[11px] flex items-center justify-center gap-1.5 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>PDF Notes Dispatched</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleDownloadNotes(video.linkedNotesId!)}
                        className="w-full py-2 px-3 rounded-lg bg-oxford-950 hover:bg-oxford-800 border border-brass-400/30 hover:border-brass-400 text-brass-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 text-brass-400" />
                        <span>Get Handwritten Notes</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
