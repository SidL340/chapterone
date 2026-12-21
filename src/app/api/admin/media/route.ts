import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";
import { saveUploadedImage, deleteStoredFile } from "@/lib/media-storage";

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({ assets });
}

export async function POST(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  try {
    const formData = await req.formData();
    const folder = String(formData.get("folder") || "general");
    const rawFiles = formData.getAll("files");
    const singleFile = formData.get("file");

    const fileList: File[] = [];
    for (const item of rawFiles) {
      if (item instanceof File && item.size > 0) fileList.push(item);
    }
    if (singleFile instanceof File && singleFile.size > 0) {
      fileList.push(singleFile);
    }

    if (fileList.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file to upload." },
        { status: 400 }
      );
    }

    if (fileList.length > 20) {
      return NextResponse.json(
        { error: "Maximum 20 photos can be uploaded in a single batch." },
        { status: 400 }
      );
    }

    const uploaded = [];
    for (const file of fileList) {
      const saved = await saveUploadedImage({ file, folder });
      const record = await prisma.mediaAsset.create({
        data: {
          fileName: saved.fileName,
          storageKey: saved.storageKey,
          publicUrl: saved.publicUrl,
          mimeType: saved.mimeType,
          bytes: saved.bytes,
          folder: saved.folder,
        },
      });
      uploaded.push(record);
    }

    await recordAuditLog({
      actorId: auth.user.id,
      action: "MEDIA_UPLOAD",
      entity: "MediaAsset",
      diff: { count: uploaded.length, folder },
    });

    return NextResponse.json({ assets: uploaded }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Asset id is required" }, { status: 400 });
  }

  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
  }

  await deleteStoredFile(existing.storageKey, existing.publicUrl);
  await prisma.mediaAsset.delete({ where: { id } });

  await recordAuditLog({
    actorId: auth.user.id,
    action: "MEDIA_DELETE",
    entity: "MediaAsset",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
