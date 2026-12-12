import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog } from "@/lib/auth-server";

const bookBedSchema = z.object({
  bedId: z.string().min(1),
  courseLabel: z.string().max(120).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in first to book a hostel bed." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = bookBedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid bedId is required" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const bed = await tx.hostelBed.findUnique({
        where: { id: parsed.data.bedId },
        include: { room: true },
      });

      if (!bed) {
        throw new Error("Hostel bed not found.");
      }
      if (bed.isOccupied) {
        throw new Error("This bed has already been allotted.");
      }

      const updatedBed = await tx.hostelBed.updateMany({
        where: { id: bed.id, isOccupied: false },
        data: { isOccupied: true },
      });
      if (updatedBed.count === 0) {
        throw new Error("This bed was just reserved by another student.");
      }

      const booking = await tx.bedBooking.create({
        data: {
          userId: user.id,
          bedId: bed.id,
          monthlyRent: bed.room.monthlyRent,
          depositPaid: bed.room.depositAmount,
          courseLabel: parsed.data.courseLabel || "Competitive Exam Aspirant",
          status: "ACTIVE",
        },
      });

      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: `CH1-HS-${Date.now().toString().slice(-6)}`,
          userId: user.id,
          category: "HOSTEL",
          amountNpr: bed.room.monthlyRent + bed.room.depositAmount,
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          status: "PENDING",
        },
      });

      return {
        booking,
        invoice,
        roomNumber: bed.room.roomNumber,
        bedLabel: bed.bedLabel,
      };
    });

    await recordAuditLog({
      actorId: user.id,
      action: "HOSTEL_BED_BOOK",
      entity: "BedBooking",
      entityId: result.booking.id,
      diff: { room: result.roomNumber, bed: result.bedLabel },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Hostel booking failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
