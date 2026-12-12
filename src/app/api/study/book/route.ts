import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog } from "@/lib/auth-server";

const bookSchema = z.object({
  seatId: z.string().min(1),
  shiftCode: z.enum(["MORNING", "EVENING", "NIGHT", "FULL_DAY_24X7"]),
  addLocker: z.boolean().default(false),
  addBeverage: z.boolean().default(false),
  months: z.number().int().min(1).max(12).default(1),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in first to reserve your desk." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const parsed = bookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking payload" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const now = new Date();
    const endDate = new Date(now.getTime() + d.months * 30 * 24 * 60 * 60 * 1000);

    const result = await prisma.$transaction(async (tx) => {
      const [seat, shift] = await Promise.all([
        tx.studySeat.findUnique({ where: { id: d.seatId } }),
        tx.studyShift.findUnique({ where: { code: d.shiftCode } }),
      ]);

      if (!seat || seat.status !== "ACTIVE") {
        throw new Error("Selected desk is unavailable or under maintenance.");
      }
      if (!shift) {
        throw new Error("Selected shift plan not found.");
      }

      // Check overlapping active bookings for this seat & shift (or 24x7 conflict)
      const conflictingBookings = await tx.seatBooking.findMany({
        where: {
          seatId: seat.id,
          status: "ACTIVE",
          endDate: { gt: now },
        },
        include: { shift: true },
      });

      const hasConflict = conflictingBookings.some((b) => {
        if (d.shiftCode === "FULL_DAY_24X7") return true;
        if (b.shift.code === "FULL_DAY_24X7") return true;
        return b.shift.code === d.shiftCode;
      });

      if (hasConflict) {
        throw new Error("This desk is already reserved for the selected shift.");
      }

      let monthlyAmount = shift.monthlyPrice;
      if (seat.tier === "WINDOW_VIEW") monthlyAmount += 250;
      if (seat.tier === "LOCKER_ATTACHED") monthlyAmount += 350;
      if (d.addLocker && seat.tier !== "LOCKER_ATTACHED") monthlyAmount += 350;
      if (d.addBeverage) monthlyAmount += 250;

      const totalNpr = monthlyAmount * d.months;
      const qrTokenSecret = `CH1-${seat.seatNumber}-${shift.code}-${crypto
        .randomBytes(4)
        .toString("hex")
        .toUpperCase()}`;

      const booking = await tx.seatBooking.create({
        data: {
          userId: user.id,
          seatId: seat.id,
          shiftId: shift.id,
          startDate: now,
          endDate,
          addLocker: d.addLocker,
          addBeverage: d.addBeverage,
          monthlyAmount,
          status: "ACTIVE",
          qrTokenSecret,
        },
      });

      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: `CH1-ST-${Date.now().toString().slice(-6)}`,
          userId: user.id,
          category: "STUDY_ROOM",
          amountNpr: totalNpr,
          dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
          status: "PENDING",
        },
      });

      return { booking, invoice, seatNumber: seat.seatNumber, shiftName: shift.name };
    });

    await recordAuditLog({
      actorId: user.id,
      action: "SEAT_BOOK_CREATE",
      entity: "SeatBooking",
      entityId: result.booking.id,
      diff: { seat: result.seatNumber, shift: result.shiftName },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Booking failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
