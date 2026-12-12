export const SESSION_COOKIE_NAME = "ch1_session";

export type AppRole =
  | "SUPER_ADMIN"
  | "CONTENT_EDITOR"
  | "FACULTY"
  | "WARDEN"
  | "FINANCE"
  | "STUDENT"
  | "PARENT";

export const STAFF_ROLES: AppRole[] = [
  "SUPER_ADMIN",
  "CONTENT_EDITOR",
  "FACULTY",
  "WARDEN",
  "FINANCE",
];

export const CMS_ADMIN_ROLES: AppRole[] = ["SUPER_ADMIN", "CONTENT_EDITOR"];

export interface SessionPayload {
  sub: string;
  name: string;
  role: AppRole;
  phone?: string | null;
  email?: string | null;
  exp?: number;
  iat?: number;
}

function getSecretString(): string {
  return (
    process.env.JWT_SECRET ||
    "chapterone-dev-secret-change-in-production-min-32-chars"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") +
    "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(getSecretString());
  return crypto.subtle.importKey(
    "raw",
    raw,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 60 * 60 * 24 * 14; // 14 days
  const header = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  );
  const body = toBase64Url(
    new TextEncoder().encode(
      JSON.stringify({
        sub: payload.sub,
        name: payload.name,
        role: payload.role,
        phone: payload.phone ?? null,
        email: payload.email ?? null,
        iat: now,
        exp,
      })
    )
  );
  const signingInput = `${header}.${body}`;
  const key = await getHmacKey();
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput)
  );
  const sig = toBase64Url(new Uint8Array(sigBuffer));
  return `${signingInput}.${sig}`;
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, bodyB64, sigB64] = parts;
    const key = await getHmacKey();
    const sigBytes = fromBase64Url(sigB64);
    const sigArrayBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      sigArrayBuffer,
      new TextEncoder().encode(`${headerB64}.${bodyB64}`)
    );
    if (!ok) return null;

    const json = JSON.parse(new TextDecoder().decode(fromBase64Url(bodyB64)));
    if (!json?.sub || !json?.role) return null;
    if (typeof json.exp === "number" && json.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      sub: String(json.sub),
      name: String(json.name ?? "Member"),
      role: String(json.role) as AppRole,
      phone: json.phone ? String(json.phone) : null,
      email: json.email ? String(json.email) : null,
      exp: json.exp,
      iat: json.iat,
    };
  } catch {
    return null;
  }
}

export function isStaffRole(role: string | undefined | null): boolean {
  if (!role) return false;
  return STAFF_ROLES.includes(role as AppRole);
}
