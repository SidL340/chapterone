import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const branchId = req.nextUrl.searchParams.get("branchId");
    const now = new Date();

    const [shifts, seats, activeBookings] = await Promise.all([
      prisma.studyShift.findMany({ orderBy: { startHour: "asc" } }),
      prisma.studySeat.findMany({
        where: branchId ? { branchId } : undefined,
        orderBy: [{ row: "asc" }, { col: "asc" }],
      }),
      prisma.seatBooking.findMany({
        where: {
          status: "ACTIVE",
          endDate: { gt: now },
        },
        include: { shift: { select: { code: true } } },
      }),
    ]);

    // Map seatId -> shiftCode -> occupied
    const occupiedMap = new Map<string, Set<string>>();
    for (const b of activeBookings) {
      if (!occupiedMap.has(b.seatId)) {
        occupiedMap.set(b.seatId, new Set());
      }
      const set = occupiedMap.get(b.seatId)!;
      set.add(b.shift.code);
      if (b.shift.code === "FULL_DAY_24X7") {
        set.add("MORNING");
        set.add("EVENING");
        set.add("NIGHT");
      }
    }

    const formattedSeats = seats.map((seat) => {
      const bookedShifts = occupiedMap.get(seat.id) || new Set<string>();
      const anyBooked = bookedShifts.size > 0;
      const statusFor = (code: string) => {
        if (seat.status !== "ACTIVE") return "MAINTENANCE";
        if (code === "FULL_DAY_24X7") {
          return anyBooked ? "RESERVED" : "AVAILABLE";
        }
        return bookedShifts.has(code) ? "RESERVED" : "AVAILABLE";
      };

      return {
        id: seat.id,
        seatNumber: seat.seatNumber,
        row: seat.row,
        col: seat.col,
        tier: seat.tier,
        floor: seat.floor,
        hasPowerSocket: seat.hasPowerSocket,
        hasReadingLamp: seat.hasReadingLamp,
        hasErgoChair: seat.hasErgoChair,
        statusByShift: {
          MORNING: statusFor("MORNING"),
          EVENING: statusFor("EVENING"),
          NIGHT: statusFor("NIGHT"),
          FULL_DAY_24X7: statusFor("FULL_DAY_24X7"),
        },
      };
    });

    return NextResponse.json({ shifts, seats: formattedSeats });
  } catch (err) {
    console.error("Study seats GET error:", err);
    return NextResponse.json({ error: "Failed to load study seats" }, { status: 500 });
  }
}
