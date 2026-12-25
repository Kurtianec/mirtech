import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const SESSION_COOKIE = "mirtech_admin_token";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function verifyAdminAuth(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const session = await db.adminSession.findUnique({
    where: { tokenHash: sha256(token) },
    select: { expiresAt: true },
  });

  if (!session) return false;
  if (session.expiresAt.getTime() <= Date.now()) {
    await db.adminSession.deleteMany({ where: { tokenHash: sha256(token) } });
    return false;
  }
  return true;
}

export async function createAdminSession(): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.adminSession.create({
    data: {
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + SESSION_DURATION_MS),
    },
  });
  return token;
}

export async function deleteAdminSession(token: string): Promise<void> {
  await db.adminSession.deleteMany({ where: { tokenHash: sha256(token) } });
}

export function checkPassword(password: string): boolean {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword || configuredPassword.length < 16 || !password) return false;
  const supplied = createHash("sha256").update(password).digest();
  const expected = createHash("sha256").update(configuredPassword).digest();
  return timingSafeEqual(supplied, expected);
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function getSessionDuration(): number {
  return SESSION_DURATION_MS;
}
