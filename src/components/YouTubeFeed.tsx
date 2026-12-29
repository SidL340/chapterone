"use client";

import { useState, useEffect } from "react";
import { Youtube, Play, FileText, Eye, CheckCircle2 } from "lucide-react";

interface ApiYouTubeVideo {
  id: string;
  videoCode: string;
  title: string;
  thumbnailUrl: string;
  viewsLabel: string;
  publishedText: string;
  duration: string;
  category: string;
  linkedNotesId?: string | null;
}

export default function YouTubeFeed() {
  const [videos, setVideos] = useState<ApiYouTubeVideo[]>([]);
  const [downloadedNotes, setDownloadedNotes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/resources")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.videos)) setVideos(d.videos);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-white border border-classroom-mintBorder shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
            <Youtube className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold text-classroom-forestDark">
              Chapter One Study Guides &amp; Video Briefings
            </h3>
            <p className="text-xs text-classroom-sageInk">
              Campus tours, concentration guides, NEB +2 &amp; entrance notes
            </p>
          </div>
        </div>

        <a
          href="https://chapteronestudyroom.blogspot.com/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-classroom-forest hover:bg-classroom-forestHover text-white text-xs font-bold uppercase tracking-wider transition-all"
        >
          <Youtube className="w-4 h-4 text-brass-300" />
          <span>Visit Study Blog</span>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <div
            key={video.id}
            className="rounded-2xl bg-white border border-classroom-mintBorder hover:border-classroom-forest overflow-hidden shadow-sm transition-all flex flex-col group"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-classroom-forestDark">
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-classroom-forestDark/85 text-[10px] font-mono text-white">
                {video.duration}
              </span>
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-classroom-forest/90 text-[10px] font-medium text-white">
                {video.category}
              </span>
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h4 className="font-serif text-sm font-bold text-classroom-forestDark line-clamp-2 leading-snug">
                  {video.title}
                </h4>
                <div className="flex items-center gap-3 text-[11px] text-classroom-sageInk mt-2 font-mono">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3 text-classroom-sageInk" />
                    {video.viewsLabel}
                  </span>
                  <span>•</span>
                  <span>{video.publishedText}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-classroom-mintBorder">
                {downloadedNotes[video.id] ? (
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] flex items-center justify-center gap-1.5 font-mono font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Available in Notes Vault</span>
                  </div>
                ) : (
                  <a
                    href="/resources"
                    onClick={() => setDownloadedNotes((prev) => ({ ...prev, [video.id]: true }))}
                    className="w-full py-2 px-3 rounded-lg bg-classroom-mint hover:bg-classroom-mintDeep border border-classroom-mintBorder text-classroom-forestDark text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FileText className="w-3.5 h-3.5 text-classroom-forest" />
                    <span>Open Handwritten Notes</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
