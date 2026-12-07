import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@/generated/prisma/client';

const connectionString =
  process.env.DATABASE_URL || 'mysql://root:@127.0.0.1:3306/findworker';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  __connStr: string | undefined;
};

// If previously cached client was created with a different connection string, reset it
if (globalForPrisma.prisma && globalForPrisma.__connStr !== connectionString) {
  globalForPrisma.prisma = undefined;
}
globalForPrisma.__connStr = connectionString;

const adapter = new PrismaMariaDb(connectionString);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
