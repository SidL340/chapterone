import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const beds = await prisma.hostelBed.findMany({
      include: {
        room: true,
        bookings: {
          where: { status: "ACTIVE" },
          include: { user: { select: { name: true } } },
          take: 1,
        },
      },
      orderBy: [{ room: { roomNumber: "asc" } }, { bedLabel: "asc" }],
    });

    const formatted = beds.map((b) => ({
      id: b.id,
      roomNumber: b.room.roomNumber,
      floor: b.room.floor,
      bedLabel: b.bedLabel,
      roomType: b.room.roomType,
      hasAC: b.room.hasAC,
      hasAttachedWashroom: b.room.hasAttachedWashroom,
      monthlyRent: b.room.monthlyRent,
      depositAmount: b.room.depositAmount,
      isOccupied: b.isOccupied,
      currentTenant: b.bookings[0]
        ? {
            name: b.bookings[0].user.name,
            course: b.bookings[0].courseLabel || "Resident Scholar",
            contact: "Verified Resident",
            checkInDate: b.bookings[0].checkInDate.toISOString().slice(0, 10),
          }
        : undefined,
    }));

    return NextResponse.json({ beds: formatted });
  } catch (err) {
    console.error("Hostel beds GET error:", err);
    return NextResponse.json({ error: "Failed to load hostel beds" }, { status: 500 });
  }
}
