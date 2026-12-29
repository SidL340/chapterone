"use client";

import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Expand, Images } from "lucide-react";
import { resolveGalleryMode } from "@/lib/ai-layout";

export interface GalleryPhotoItem {
  id?: string;
  url: string;
  caption?: string | null;
  altText?: string | null;
  isCover?: boolean;
}

interface GalleryRendererProps {
  photos: GalleryPhotoItem[];
  layoutPreference?: string;
  titleFallback?: string;
}

export default function GalleryRenderer({
  photos,
  layoutPreference = "AUTO_AI",
  titleFallback = "Chapter One Gallery",
}: GalleryRendererProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, photos.length]);

  if (!photos || photos.length === 0) return null;

  const mode = resolveGalleryMode(photos.length, layoutPreference);

  const renderTile = (
    photo: GalleryPhotoItem,
    index: number,
    extraClasses = "aspect-[16/10]"
  ) => (
    <button
      key={`${photo.url}-${index}`}
      type="button"
      onClick={() => setLightboxIndex(index)}
      className={`group relative overflow-hidden rounded-xl border-2 border-classroom-mintBorder bg-classroom-cream text-left w-full ${extraClasses}`}
    >
      <img
        src={photo.url}
        alt={photo.altText || photo.caption || titleFallback}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
        <span className="text-xs text-slate-100 font-medium line-clamp-1 pr-2">
          {photo.caption || titleFallback}
        </span>
        <span className="p-1.5 rounded-md bg-classroom-forestDark/90 border border-classroom-forest text-brass-300 shrink-0">
          <Expand className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] font-mono text-classroom-sageInk">
        <span className="flex items-center gap-1.5">
          <Images className="w-3.5 h-3.5 text-classroom-forest" />
          <span>
            {photos.length} {photos.length === 1 ? "Photo" : "Photos"} • AI Layout:{" "}
            <strong className="text-classroom-forestDark">{mode.replace(/_/g, " ")}</strong>
          </span>
        </span>
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="text-classroom-forest font-bold hover:underline"
        >
          Open Lightbox
        </button>
      </div>

      {mode === "SINGLE_HERO" && renderTile(photos[0], 0, "aspect-[16/9]")}

      {mode === "DUAL_FRAME" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {photos.slice(0, 2).map((p, i) => renderTile(p, i, "aspect-[4/3]"))}
        </div>
      )}

      {mode === "ASYMMETRIC_TRIPTYCH" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">{renderTile(photos[0], 0, "aspect-[16/10] md:h-full")}</div>
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3">
            {photos[1] && renderTile(photos[1], 1, "aspect-[16/10]")}
            {photos[2] && renderTile(photos[2], 2, "aspect-[16/10]")}
          </div>
        </div>
      )}

      {mode === "BENTO_CLUSTER" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="col-span-2 row-span-2">
            {renderTile(photos[0], 0, "aspect-[4/3] md:h-full")}
          </div>
          {photos.slice(1, 5).map((p, idx) => (
            <div key={`${p.url}-${idx + 1}`}>
              {renderTile(p, idx + 1, "aspect-[4/3]")}
            </div>
          ))}
        </div>
      )}

      {mode === "FILMSTRIP_LIGHTBOX" && (
        <div className="space-y-3">
          {renderTile(photos[0], 0, "aspect-[16/9]")}
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {photos.slice(1, 7).map((p, idx) => {
              const realIdx = idx + 1;
              const isLastVisible = idx === 5 && photos.length > 7;
              return (
                <div key={`${p.url}-${realIdx}`} className="relative">
                  {renderTile(p, realIdx, "aspect-square")}
                  {isLastVisible && (
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(realIdx)}
                      className="absolute inset-0 rounded-xl bg-classroom-forestDark/85 border border-brass-400/50 flex items-center justify-center font-mono text-sm font-bold text-brass-300"
                    >
                      +{photos.length - 6} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="font-mono">
              {lightboxIndex + 1} / {photos.length} •{" "}
              {photos[lightboxIndex].caption || titleFallback}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="p-2 rounded-lg bg-oxford-900 border border-oxford-700 text-slate-200 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 min-h-0">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                }
                className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-oxford-900/90 border border-oxford-700 text-white hover:border-brass-400"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={photos[lightboxIndex].url}
              alt={photos[lightboxIndex].altText || titleFallback}
              className="max-h-full max-w-full object-contain rounded-lg border border-oxford-800 shadow-2xl"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-oxford-900/90 border border-oxford-700 text-white hover:border-brass-400"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {photos[lightboxIndex].caption && (
            <p className="text-center text-xs text-slate-300">
              {photos[lightboxIndex].caption}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
