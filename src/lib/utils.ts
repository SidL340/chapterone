import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, symbol = "Rs."): string {
  const formatted = new Intl.NumberFormat("en-NP", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${symbol} ${formatted}`;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("977") && digits.length >= 13) {
    return `+${digits}`;
  }
  if (digits.length === 10 && digits.startsWith("9")) {
    return `+977${digits}`;
  }
  if (raw.trim().startsWith("+")) {
    return `+${digits}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppUrl(phoneNumber: string, text: string): string {
  const cleanDigits = phoneNumber.replace(/\D/g, "");
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}
