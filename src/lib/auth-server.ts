import crypto from 'crypto';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin } from 'better-auth/plugins';
import prisma from './prisma';

const globalForAuthSecret = globalThis as unknown as {
  __gigfolioAuthSecret?: string;
};

if (!globalForAuthSecret.__gigfolioAuthSecret) {
  globalForAuthSecret.__gigfolioAuthSecret =
    process.env.BETTER_AUTH_SECRET || crypto.randomBytes(32).toString('hex');
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'mysql',
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'freelancer',
        input: true,
      },
      workerProfileId: {
        type: 'string',
        required: false,
        input: true,
      },
    },
  },
  plugins: [
    admin(),
  ],
  secret: globalForAuthSecret.__gigfolioAuthSecret,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://*.run.app',
  ],
});

export type Auth = typeof auth;
