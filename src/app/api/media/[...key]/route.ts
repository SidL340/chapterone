import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { resolveSafeUploadPath } from "@/lib/media-storage";

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export async function GET(
  _req: NextRequest,
  context: { params: { key: string[] } }
) {
  try {
    const segments = context.params?.key || [];
    const safePath = resolveSafeUploadPath(segments);
    if (!safePath) {
      return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = EXT_TO_MIME[ext] || "application/octet-stream";

    const bytes = await readFile(safePath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Media file not found" }, { status: 404 });
  }
}
