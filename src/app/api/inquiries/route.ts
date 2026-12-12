import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl, normalizePhone } from "@/lib/utils";

const inquirySchema = z.object({
  studentName: z.string().min(2, "Full name is required").max(120),
  phone: z.string().min(7, "Valid mobile number is required").max(25),
  email: z.string().email().optional().or(z.literal("")),
  branchId: z.string().optional().nullable(),
  serviceId: z.string().optional().nullable(),
  vertical: z
    .enum(["STUDY_SPACE", "COACHING", "HOSTEL", "COMBO", "GENERAL"])
    .default("GENERAL"),
  targetExam: z.string().max(120).optional().nullable(),
  preferredMode: z.string().max(120).optional().nullable(),
  message: z.string().max(1500).optional().nullable(),
  sourcePage: z.string().max(120).default("/inquiry"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry form data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const normalizedPhone = normalizePhone(d.phone);

    const [settings, branch, service] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      d.branchId
        ? prisma.branch.findUnique({ where: { id: d.branchId } })
        : prisma.branch.findFirst({ where: { isPrimary: true, isActive: true } }),
      d.serviceId ? prisma.service.findUnique({ where: { id: d.serviceId } }) : null,
    ]);

    const targetWhatsapp =
      branch?.whatsappNumber ||
      settings?.admissionsWhatsapp ||
      process.env.WHATSAPP_ADMISSIONS_NUMBER ||
      "9779800000001";

    const whatsappSummary = [
      `Namaste Chapter One! New Inquiry:`,
      `Name: ${d.studentName}`,
      `Phone: ${normalizedPhone}`,
      `Interest: ${service?.title || d.vertical.replace("_", " ")}`,
      d.targetExam ? `Target Exam: ${d.targetExam}` : null,
      d.preferredMode ? `Preference: ${d.preferredMode}` : null,
      branch ? `Campus: ${branch.name}` : null,
      d.message ? `Message: ${d.message}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl = buildWhatsAppUrl(targetWhatsapp, whatsappSummary);

    const inquiry = await prisma.inquiry.create({
      data: {
        studentName: d.studentName,
        phone: normalizedPhone,
        email: d.email || null,
        branchId: branch?.id || null,
        serviceId: service?.id || null,
        vertical: d.vertical,
        targetExam: d.targetExam || null,
        preferredMode: d.preferredMode || null,
        message: d.message || null,
        sourcePage: d.sourcePage,
        whatsappSent: true,
        status: "NEW",
      },
    });

    // Optional Meta WhatsApp Business Cloud API notification if provisioned
    if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      try {
        await fetch(
          `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: targetWhatsapp.replace(/\D/g, ""),
              type: "text",
              text: { body: whatsappSummary },
            }),
          }
        );
      } catch (waErr) {
        console.error("WhatsApp Cloud API webhook error:", waErr);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        inquiryId: inquiry.id,
        whatsappUrl,
        targetWhatsapp,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Inquiry submit error:", err);
    return NextResponse.json(
      { error: "Failed to record inquiry" },
      { status: 500 }
    );
  }
}
