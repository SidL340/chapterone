import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  isStaffRole,
  AppRole,
} from "./session";

export async function hashSecret(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifySecret(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function getCurrentUser() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      guardianPhone: true,
      kycStatus: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user || !user.isActive) return null;
  return user;
}

export type StaffAuthResult =
  | { error: string; status: 401 | 403; user: null }
  | {
      error: null;
      status: 200;
      user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
    };

export async function requireStaffUser(): Promise<StaffAuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required", status: 401, user: null };
  }
  if (!isStaffRole(user.role)) {
    return { error: "Admin or Staff privileges required", status: 403, user: null };
  }
  return { error: null, status: 200, user };
}

export async function createSessionCookie(user: {
  id: string;
  name: string;
  role: string;
  phone?: string | null;
  email?: string | null;
}) {
  const token = await signSessionToken({
    sub: user.id,
    name: user.name,
    role: user.role as AppRole,
    phone: user.phone,
    email: user.email,
  });

  const proto = headers().get("x-forwarded-proto");
  const isHttps = proto === "https";

  cookies().set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 14, // 14 days
  });

  return token;
}

export function clearSessionCookie() {
  cookies().set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  diff?: unknown;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        diffJson: params.diff ? JSON.stringify(params.diff) : null,
      },
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}
