import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog } from "@/lib/auth-server";
import { isStaffRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const [batches, recordings, enrollments] = await Promise.all([
      prisma.coachingBatch.findMany({ orderBy: { title: "asc" } }),
      prisma.recordedLecture.findMany({ orderBy: { id: "asc" } }),
      user
        ? prisma.enrollment.findMany({
            where: { userId: user.id, status: "ACTIVE" },
            select: { batchId: true },
          })
        : Promise.resolve([]),
    ]);

    const enrolledBatchIds = new Set(enrollments.map((e) => e.batchId));
    const isStaff = isStaffRole(user?.role);

    const safeBatches = batches.map((b) => ({
      id: b.id,
      title: b.title,
      targetExam: b.targetExam,
      instructor: {
        name: b.instructorName,
        title: b.instructorTitle,
        avatar:
          b.instructorAvatar ||
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      },
      mode: b.mode,
      nextLiveClass: {
        title: b.nextClassTitle || "Interactive Masterclass",
        startTime: b.nextClassTime || b.scheduleText,
        durationMinutes: b.nextClassDuration,
        isLiveNow: b.isLiveNow,
      },
      totalStudents: b.totalStudents,
      monthlyFee: b.monthlyFee,
      thumbnail:
        b.thumbnailUrl ||
        "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600",
      schedule: b.scheduleText,
      isEnrolled: isStaff || enrolledBatchIds.has(b.id),
    }));

    return NextResponse.json({
      batches: safeBatches,
      recordings,
      user: user
        ? { id: user.id, name: user.name, phone: user.phone, role: user.role }
        : null,
    });
  } catch (err) {
    console.error("Coaching GET error:", err);
    return NextResponse.json({ error: "Failed to load coaching data" }, { status: 500 });
  }
}

const enrollSchema = z.object({
  batchId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in first to enroll in a coaching batch." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid batchId required" }, { status: 400 });
    }

    const batch = await prisma.coachingBatch.findUnique({
      where: { id: parsed.data.batchId },
    });
    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_batchId: { userId: user.id, batchId: batch.id } },
    });
    if (existing) {
      return NextResponse.json({ enrollment: existing, alreadyEnrolled: true });
    }

    const result = await prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.create({
        data: { userId: user.id, batchId: batch.id, status: "ACTIVE" },
      });
      await tx.coachingBatch.update({
        where: { id: batch.id },
        data: { totalStudents: { increment: 1 } },
      });
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: `CH1-CO-${Date.now().toString().slice(-6)}`,
          userId: user.id,
          category: "COACHING",
          amountNpr: batch.monthlyFee,
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          status: "PENDING",
        },
      });
      return { enrollment, invoice };
    });

    await recordAuditLog({
      actorId: user.id,
      action: "BATCH_ENROLL",
      entity: "Enrollment",
      entityId: result.enrollment.id,
      diff: { batchId: batch.id },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Batch enroll error:", err);
    return NextResponse.json({ error: "Enrollment failed" }, { status: 500 });
  }
}
