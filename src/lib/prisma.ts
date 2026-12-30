import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@/generated/prisma/client';
import { createMockPrismaClient } from './mock-prisma';

function normalizeMariaDbUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  // @prisma/adapter-mariadb requires the mariadb:// scheme, while MySQL/phpMyAdmin configs often use mysql://
  const normalized = trimmed.startsWith('mysql://')
    ? `mariadb://${trimmed.slice('mysql://'.length)}`
    : trimmed;

  if (!normalized.startsWith('mariadb://')) {
    return null;
  }

  try {
    const parsed = new URL(normalized);
    if (!parsed.hostname || !parsed.pathname || parsed.pathname === '/') {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

const connectionString = normalizeMariaDbUrl(process.env.DATABASE_URL);
const cacheKey = connectionString ?? '__in_memory_demo__';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  __gigfolioDbKey: string | undefined;
};

if (globalForPrisma.prisma && globalForPrisma.__gigfolioDbKey !== cacheKey) {
  globalForPrisma.prisma = undefined;
}
globalForPrisma.__gigfolioDbKey = cacheKey;

export const isUsingMockDatabase = !connectionString;

function createPrismaInstance(): PrismaClient {
  if (!connectionString) {
    return createMockPrismaClient();
  }

  try {
    const adapter = new PrismaMariaDb(connectionString);
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  } catch (err) {
    console.warn('[GigFolio] Failed to initialize MySQL/MariaDB client — falling back to in-memory demo store.', err);
    return createMockPrismaClient();
  }
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaInstance();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
