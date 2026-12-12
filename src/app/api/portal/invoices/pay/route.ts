import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog } from "@/lib/auth-server";

const paySchema = z.object({
  invoiceId: z.string().min(1),
  paymentMethod: z.enum(["ESEWA", "KHALTI", "FONEPAY", "BANK"]),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = paySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: parsed.data.invoiceId },
    });
    if (!invoice || invoice.userId !== user.id) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    if (invoice.status === "PAID") {
      return NextResponse.json({ invoice });
    }

    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: "PAID",
        paymentMethod: parsed.data.paymentMethod,
        paidAt: new Date(),
      },
    });

    await recordAuditLog({
      actorId: user.id,
      action: "INVOICE_SETTLED",
      entity: "Invoice",
      entityId: updated.id,
      diff: { method: parsed.data.paymentMethod, amountNpr: updated.amountNpr },
    });

    return NextResponse.json({ invoice: updated });
  } catch (err) {
    console.error("Invoice pay error:", err);
    return NextResponse.json({ error: "Payment update failed" }, { status: 500 });
  }
}
