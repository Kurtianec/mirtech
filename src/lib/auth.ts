import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "mirtech2024";
const SESSION_COOKIE = "mirtech_admin_token";
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function verifyAdminAuth(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) return false;

  const session = await db.adminSession.findUnique({
    where: { token },
  });

  if (!session) return false;

  if (new Date() > session.expiresAt) {
    await db.adminSession.delete({ where: { token } }).catch(() => {});
    return false;
  }

  return true;
}

export async function createAdminSession(): Promise<string> {
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.adminSession.create({
    data: { token, expiresAt },
  });

  return token;
}

export async function deleteAdminSession(token: string): Promise<void> {
  await db.adminSession.delete({ where: { token } }).catch(() => {});
}

export function checkPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

export function getSessionCookieName(): string {
  return SESSION_COOKIE;
}

export function getSessionDuration(): number {
  return SESSION_DURATION_MS;
}
