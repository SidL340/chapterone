import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const [seatBookings, bedBookings, enrollments, invoices, tickets] =
    await Promise.all([
      prisma.seatBooking.findMany({
        where: { userId: user.id },
        include: { seat: true, shift: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.bedBooking.findMany({
        where: { userId: user.id },
        include: { bed: { include: { room: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.enrollment.findMany({
        where: { userId: user.id },
        include: { batch: true },
        orderBy: { enrolledAt: "desc" },
      }),
      prisma.invoice.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.supportTicket.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  return NextResponse.json({
    user,
    seatBookings,
    bedBookings,
    enrollments,
    invoices,
    tickets,
  });
}
