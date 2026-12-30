import crypto from 'crypto';
import { cookies, headers } from 'next/headers';
import prisma from '@/lib/prisma';

export const ADMIN_SESSION_COOKIE = 'fw_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function isHttpsRequest(reqHeaders: Headers, fallbackProtocol?: string): boolean {
  const forwardedProto = reqHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto === 'https') return true;
  if (fallbackProtocol?.toLowerCase() === 'https:') return true;
  const host = (reqHeaders.get('x-forwarded-host') || reqHeaders.get('host') || '').toLowerCase();
  if (host.includes('.run.app')) return true;
  return false;
}

export function hashAdminPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyAdminPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHash] = storedHash.split(':');
  if (!salt || !expectedHash) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function generateAdminToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function getAdminSessionExpiry(): Date {
  return new Date(Date.now() + SESSION_TTL_MS);
}

export async function getAdminTokenFromRequest(): Promise<string | null> {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (cookieToken) return cookieToken;

  const headerStore = await headers();
  const authHeader = headerStore.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  return null;
}

export async function getAdminSessionFromCookie() {
  try {
    const token = await getAdminTokenFromRequest();
    if (!token) return null;

    const session = await prisma.adminSession.findUnique({
      where: { token },
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            createdAt: true,
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
      }
      return null;
    }

    return session;
  } catch (err) {
    return null;
  }
}
