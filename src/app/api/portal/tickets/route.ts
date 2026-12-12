import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog } from "@/lib/auth-server";

const ticketSchema = z.object({
  category: z.enum([
    "HOSTEL_MAINTENANCE",
    "STUDY_DESK",
    "COACHING_DRM",
    "BILLING",
    "GATE_PASS",
  ]),
  subject: z.string().min(3).max(160),
  details: z.string().min(5).max(1500),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid support ticket" },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId: user.id,
        category: parsed.data.category,
        subject: parsed.data.subject,
        details: parsed.data.details,
        status: "OPEN",
      },
    });

    await recordAuditLog({
      actorId: user.id,
      action: "TICKET_CREATE",
      entity: "SupportTicket",
      entityId: ticket.id,
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    console.error("Create ticket error:", err);
    return NextResponse.json({ error: "Failed to submit ticket" }, { status: 500 });
  }
}
