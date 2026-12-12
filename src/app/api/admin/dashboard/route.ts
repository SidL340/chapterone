import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffUser, recordAuditLog } from "@/lib/auth-server";

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const [
    totalSeats,
    activeSeatBookings,
    totalBeds,
    occupiedBeds,
    servicesCount,
    blogsCount,
    newInquiriesCount,
    activeOffersCount,
    seats,
    beds,
    auditLogs,
  ] = await Promise.all([
    prisma.studySeat.count(),
    prisma.seatBooking.count({ where: { status: "ACTIVE" } }),
    prisma.hostelBed.count(),
    prisma.hostelBed.count({ where: { isOccupied: true } }),
    prisma.service.count({ where: { isPublished: true } }),
    prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.splashOffer.count({ where: { isActive: true } }),
    prisma.studySeat.findMany({
      orderBy: [{ row: "asc" }, { col: "asc" }],
      take: 24,
    }),
    prisma.hostelBed.findMany({
      include: {
        room: true,
        bookings: {
          where: { status: "ACTIVE" },
          include: { user: { select: { name: true, phone: true } } },
          take: 1,
        },
      },
      orderBy: [{ room: { roomNumber: "asc" } }, { bedLabel: "asc" }],
    }),
    prisma.auditLog.findMany({
      include: { actor: { select: { name: true, role: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return NextResponse.json({
    kpis: {
      totalSeats,
      activeSeatBookings,
      totalBeds,
      occupiedBeds,
      servicesCount,
      blogsCount,
      newInquiriesCount,
      activeOffersCount,
    },
    seats,
    beds,
    auditLogs,
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireStaffUser();
  if (auth.error || !auth.user) {
    return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
  }

  const body = await req.json();
  if (body.action === "TOGGLE_SEAT" && body.seatId) {
    const seat = await prisma.studySeat.findUnique({ where: { id: body.seatId } });
    if (!seat) {
      return NextResponse.json({ error: "Seat not found" }, { status: 404 });
    }
    const nextStatus = seat.status === "ACTIVE" ? "MAINTENANCE" : "ACTIVE";
    const updated = await prisma.studySeat.update({
      where: { id: seat.id },
      data: { status: nextStatus },
    });
    await recordAuditLog({
      actorId: auth.user.id,
      action: "SEAT_STATUS_TOGGLE",
      entity: "StudySeat",
      entityId: seat.id,
      diff: { status: nextStatus },
    });
    return NextResponse.json({ seat: updated });
  }

  return NextResponse.json({ error: "Unsupported dashboard action" }, { status: 400 });
}
