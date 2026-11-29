import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth-server';
import { toNextJsHandler } from 'better-auth/next-js';
import { authLimiter } from '@/server/utils/rate-limit';

const handlers = toNextJsHandler(auth);

export async function GET(req: NextRequest) {
  return handlers.GET(req);
}

export async function POST(req: NextRequest) {
  const rateLimited = await authLimiter(req);
  if (rateLimited) return rateLimited;
  return handlers.POST(req);
}

