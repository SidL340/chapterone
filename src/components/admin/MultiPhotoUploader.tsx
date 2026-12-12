"use client";

import { useState } from "react";
import {
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

export interface ManagedPhoto {
  url: string;
  caption?: string | null;
  altText?: string | null;
  isCover?: boolean;
  sortOrder?: number;
}

interface MultiPhotoUploaderProps {
  photos: ManagedPhoto[];
  onChange: (next: ManagedPhoto[]) => void;
  folder?: string;
}

export default function MultiPhotoUploader({
  photos,
  onChange,
  folder = "cms",
}: MultiPhotoUploaderProps) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("folder", folder);
      Array.from(files).forEach((file) => formData.append("files", file));

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      const added: ManagedPhoto[] = (data.assets || []).map(
        (asset: { publicUrl: string; fileName: string }, i: number) => ({
          url: asset.publicUrl,
          caption: asset.fileName.replace(/\.[^/.]+$/, ""),
          altText: asset.fileName.replace(/\.[^/.]+$/, ""),
          isCover: photos.length === 0 && i === 0,
          sortOrder: photos.length + i,
        })
      );

      onChange([...photos, ...added]);
    } catch {
      setError("Failed to upload photos.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    onChange([
      ...photos,
      {
        url: clean,
        caption: "",
        altText: "",
        isCover: photos.length === 0,
        sortOrder: photos.length,
      },
    ]);
    setUrlInput("");
  };

  const setCover = (index: number) => {
    onChange(
      photos.map((p, idx) => ({
        ...p,
        isCover: idx === index,
      }))
    );
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy.map((p, i) => ({ ...p, sortOrder: i })));
  };

  const removePhoto = (index: number) => {
    const filtered = photos.filter((_, idx) => idx !== index);
    if (filtered.length > 0 && !filtered.some((p) => p.isCover)) {
      filtered[0].isCover = true;
    }
    onChange(filtered.map((p, i) => ({ ...p, sortOrder: i })));
  };

  const updateField = (index: number, field: "caption" | "altText", value: string) => {
    onChange(
      photos.map((p, idx) => (idx === index ? { ...p, [field]: value } : p))
    );
  };

  return (
    <div className="space-y-3 p-4 rounded-xl bg-oxford-950/70 border border-oxford-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-brass-400" />
            <span>Multi-Photo Gallery ({photos.length} attached)</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Upload several photos at once or paste URLs — AI auto-adapts grid layout by count.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brass-500 hover:bg-brass-600 text-oxford-950 font-bold text-xs uppercase tracking-wider transition-colors">
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          <span>{uploading ? "Uploading..." : "Upload Several Photos"}</span>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* Add External Image URL */}
      <div className="flex gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Or paste an image URL (https://...)"
          className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-oxford-900 border border-oxford-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brass-400"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-3 py-1.5 rounded-lg bg-oxford-800 hover:bg-oxford-700 text-slate-200 text-xs font-semibold border border-oxford-700 flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add URL</span>
        </button>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {/* Attached Photos List */}
      {photos.length > 0 && (
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {photos.map((photo, idx) => (
            <div
              key={`${photo.url}-${idx}`}
              className="flex flex-col sm:flex-row gap-3 p-2.5 rounded-lg bg-oxford-900 border border-oxford-800 items-start sm:items-center"
            >
              <img
                src={photo.url}
                alt={photo.altText || "Preview"}
                className="w-20 h-14 rounded object-cover border border-oxford-700 shrink-0 bg-black"
              />

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                <input
                  type="text"
                  value={photo.caption || ""}
                  onChange={(e) => updateField(idx, "caption", e.target.value)}
                  placeholder="Photo caption..."
                  className="px-2.5 py-1 text-xs rounded bg-oxford-950 border border-oxford-800 text-slate-200"
                />
                <input
                  type="text"
                  value={photo.altText || ""}
                  onChange={(e) => updateField(idx, "altText", e.target.value)}
                  placeholder="SEO alt text..."
                  className="px-2.5 py-1 text-xs rounded bg-oxford-950 border border-oxford-800 text-slate-200"
                />
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setCover(idx)}
                  title="Set as Cover Photo"
                  className={`p-1.5 rounded border text-xs ${
                    photo.isCover
                      ? "bg-brass-500/20 border-brass-400 text-brass-300"
                      : "bg-oxford-950 border-oxford-800 text-slate-400 hover:text-white"
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePhoto(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded bg-oxford-950 border border-oxford-800 text-slate-400 hover:text-white disabled:opacity-30"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePhoto(idx, 1)}
                  disabled={idx === photos.length - 1}
                  className="p-1.5 rounded bg-oxford-950 border border-oxford-800 text-slate-400 hover:text-white disabled:opacity-30"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className="p-1.5 rounded bg-rose-950/60 border border-rose-800/40 text-rose-400 hover:text-rose-200"
                  title="Remove Photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
