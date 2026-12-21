import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let databaseConnected = false;
  try {
    await prisma.siteSettings.count();
    databaseConnected = true;
  } catch {
    databaseConnected = false;
  }

  return NextResponse.json(
    {
      ok: true,
      runtime: process.env.VERCEL === "1" ? "vercel" : "node",
      mediaDriver: process.env.BLOB_READ_WRITE_TOKEN ? "vercel-blob" : "local-disk",
      databaseConnected,
    },
    { status: databaseConnected ? 200 : 503 }
  );
}
