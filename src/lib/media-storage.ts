import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put, del } from "@vercel/blob";

const UPLOAD_ROOT = path.resolve(process.cwd(), "storage", "uploads");

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeFolder(folder: string): string {
  const clean = folder.toLowerCase().replace(/[^a-z0-9-_]/g, "");
  return clean || "general";
}

export async function saveUploadedImage(params: {
  file: File;
  folder?: string;
}): Promise<{
  fileName: string;
  storageKey: string;
  publicUrl: string;
  mimeType: string;
  bytes: number;
  folder: string;
}> {
  const { file } = params;
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error(
      `Unsupported image format (${file.type || "unknown"}). Allowed: JPG, PNG, WebP, GIF, AVIF.`
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image file size must be between 1 byte and 10 MB.");
  }

  const folder = sanitizeFolder(params.folder || "general");
  const safeBase =
    (file.name || "image")
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 40) || "photo";

  const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}${ext}`;
  const storageKey = `${folder}/${uniqueName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Use Vercel Blob when running with BLOB_READ_WRITE_TOKEN (serverless Vercel deployments)
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`chapterone/${storageKey}`, buffer, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: false,
    });
    return {
      fileName: file.name || uniqueName,
      storageKey,
      publicUrl: blob.url,
      mimeType: file.type,
      bytes: file.size,
      folder,
    };
  }

  // Vercel serverless filesystem is ephemeral/read-only unless Blob is connected
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Vercel Blob is not connected yet (missing BLOB_READ_WRITE_TOKEN). Enable Blob in Vercel Storage or add photos via URL."
    );
  }

  // Persistent local disk storage (Hostinger Cloud Node.js / local dev)
  const targetDir = path.join(UPLOAD_ROOT, folder);
  await mkdir(targetDir, { recursive: true });
  const fullPath = path.join(targetDir, uniqueName);
  await writeFile(fullPath, buffer);

  return {
    fileName: file.name || uniqueName,
    storageKey,
    publicUrl: `/api/media/${storageKey}`,
    mimeType: file.type,
    bytes: file.size,
    folder,
  };
}

export function resolveSafeUploadPath(segments: string[]): string | null {
  if (!segments || segments.length === 0) return null;
  const joined = path.join(UPLOAD_ROOT, ...segments);
  const resolved = path.resolve(joined);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    return null;
  }
  return resolved;
}

export async function deleteStoredFile(
  storageKey: string,
  publicUrl?: string | null
): Promise<void> {
  if (
    publicUrl &&
    publicUrl.startsWith("https://") &&
    process.env.BLOB_READ_WRITE_TOKEN
  ) {
    try {
      await del(publicUrl);
    } catch {
      // Ignore if blob already removed
    }
    return;
  }

  const segments = storageKey.split("/").filter(Boolean);
  const resolved = resolveSafeUploadPath(segments);
  if (!resolved) return;
  try {
    await unlink(resolved);
  } catch {
    // Ignore if already absent on disk
  }
}
