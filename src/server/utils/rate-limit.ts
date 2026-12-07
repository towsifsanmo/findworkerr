import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, type Store, type Options, type IncrementResponse, type ClientRateLimitInfo } from 'express-rate-limit';
import prisma from '@/lib/prisma';

export interface RateLimiterConfig {
  windowMs: number;
  limit: number;
  message?: string;
  name?: string;
}

export interface ClientInfo {
  ip: string;
}

/**
 * Extracts client IP address from standard headers in Next.js
 */
export function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0].trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  return '127.0.0.1';
}

/**
 * MySQL-backed Store for express-rate-limit (persisted in `rate_limit` table).
 * Allows admins to view blocked IPs and unblock any IP instantly by deleting its row.
 */
class PrismaRateLimitStore implements Store {
  private windowMs = 15 * 60 * 1000;
  public readonly prefix: string;
  public readonly localKeys = false;

  constructor(limiterName: string) {
    this.prefix = limiterName;
  }

  init(options: Options): void {
    this.windowMs = options.windowMs;
  }

  private buildKey(ip: string): string {
    return `${this.prefix}:${ip}`;
  }

  async get(ip: string): Promise<ClientRateLimitInfo | undefined> {
    const record = await prisma.rateLimit.findUnique({
      where: { key: this.buildKey(ip) },
    });
    if (!record || record.resetAt <= new Date()) {
      return undefined;
    }
    return {
      totalHits: record.hits,
      resetTime: record.resetAt,
    };
  }

  async increment(ip: string): Promise<IncrementResponse> {
    const key = this.buildKey(ip);
    const now = new Date();
    const nextResetAt = new Date(now.getTime() + this.windowMs);

    const existing = await prisma.rateLimit.findUnique({
      where: { key },
    });

    if (!existing || existing.resetAt <= now) {
      const upserted = await prisma.rateLimit.upsert({
        where: { key },
        update: {
          hits: 1,
          resetAt: nextResetAt,
          ipAddress: ip,
          limiter: this.prefix,
        },
        create: {
          key,
          limiter: this.prefix,
          ipAddress: ip,
          hits: 1,
          resetAt: nextResetAt,
        },
      });
      return {
        totalHits: upserted.hits,
        resetTime: upserted.resetAt,
      };
    }

    const updated = await prisma.rateLimit.update({
      where: { key },
      data: {
        hits: { increment: 1 },
      },
    });

    return {
      totalHits: updated.hits,
      resetTime: updated.resetAt,
    };
  }

  async decrement(ip: string): Promise<void> {
    const key = this.buildKey(ip);
    const existing = await prisma.rateLimit.findUnique({ where: { key } });
    if (existing && existing.hits > 0) {
      await prisma.rateLimit.update({
        where: { key },
        data: { hits: { decrement: 1 } },
      }).catch(() => {});
    }
  }

  async resetKey(ip: string): Promise<void> {
    await prisma.rateLimit.deleteMany({
      where: { key: this.buildKey(ip) },
    }).catch(() => {});
  }
}

/**
 * Adapts express-rate-limit to work seamlessly with Next.js App Router (NextRequest / NextResponse).
 * Returns null if allowed, or a 429 NextResponse with standard headers if rate limited.
 */
export function createNextRateLimiter(config: RateLimiterConfig) {
  const errorMessage = config.message || 'Too many requests, please try again later.';
  const limiterName = config.name || 'general';

  const limiter = rateLimit({
    windowMs: config.windowMs,
    limit: config.limit,
    standardHeaders: true,
    legacyHeaders: false,
    validate: false,
    store: new PrismaRateLimitStore(limiterName),
    keyGenerator: (req: any) => req.ip || '127.0.0.1',
    handler: (req: any, res: any, _next: any, options: any) => {
      res.status(options.statusCode || 429);
      res.json(options.message);
      if (typeof req._onBlocked === 'function') {
        req._onBlocked();
      }
    },
    message: {
      success: false,
      error: errorMessage,
      code: 'RATE_LIMIT_EXCEEDED',
    },
  });

  return async function rateLimitCheck(req: NextRequest): Promise<NextResponse | null> {
    const ip = getClientIp(req);
    const resHeaders: Record<string, string> = {};
    let statusCode = 200;
    let responseBody: any = null;

    const mockRes = {
      statusCode: 200,
      setHeader(name: string, value: any) {
        resHeaders[name] = String(value);
      },
      getHeader(name: string) {
        return resHeaders[name];
      },
      status(code: number) {
        statusCode = code;
        this.statusCode = code;
        return this;
      },
      json(body: any) {
        responseBody = body;
      },
      send(body: any) {
        responseBody = body;
      },
      end() {},
    };

    return new Promise<NextResponse | null>((resolve, reject) => {
      const mockReq = {
        ip,
        headers: Object.fromEntries(req.headers.entries()),
        method: req.method,
        url: req.url,
        path: req.nextUrl.pathname,
        _onBlocked: () => {
          const resp = NextResponse.json(
            responseBody || {
              success: false,
              error: errorMessage,
              code: 'RATE_LIMIT_EXCEEDED',
            },
            { status: statusCode || 429 }
          );

          for (const [key, val] of Object.entries(resHeaders)) {
            resp.headers.set(key, val);
          }

          resolve(resp);
        },
      };

      limiter(mockReq as any, mockRes as any, (err: any) => {
        if (err) return reject(err);
        resolve(null);
      });
    });
  };
}

/**
 * 1. Authentication Limiter
 * Protects against credential stuffing & brute-force login/register attacks.
 * Max 15 requests per 15 minutes per IP (stored in MySQL `rate_limit` table).
 */
export const authLimiter = createNextRateLimiter({
  name: 'auth',
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 15,
  message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
});

/**
 * 2. Inquiry / Lead Form Limiter
 * Protects specialists against automated spam / direct message bots.
 * Max 5 inquiries per 15 minutes per IP.
 */
export const inquiryLimiter = createNextRateLimiter({
  name: 'inquiry',
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  message: 'Too many inquiries submitted from this IP. Please wait a few minutes before submitting another.',
});

/**
 * 3. Review Submission Limiter
 * Prevents review flooding / fake reputation manipulation.
 * Max 10 reviews per hour per IP.
 */
export const reviewLimiter = createNextRateLimiter({
  name: 'review',
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10,
  message: 'Review submission limit reached for this IP. Please try again later.',
});

/**
 * 4. Clap / Interaction Limiter
 * Prevents click macros & clap flooding on field notes/blog articles.
 * Max 30 claps per minute per IP.
 */
export const clapLimiter = createNextRateLimiter({
  name: 'clap',
  windowMs: 60 * 1000, // 1 minute
  limit: 30,
  message: 'You are clapping too quickly. Please pause a moment.',
});

/**
 * 5. File Upload Limiter
 * Prevents storage abuse and bandwidth denial-of-service on upload endpoint.
 * Max 15 uploads per 15 minutes per IP.
 */
export const uploadLimiter = createNextRateLimiter({
  name: 'upload',
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 15,
  message: 'Upload quota reached for this session. Please try again in 15 minutes.',
});

/**
 * 6. Visitor Analytics & Tracking Limiter
 * Prevents bot loops and analytics database flooding.
 * Max 120 tracking events per minute per IP.
 */
export const trackLimiter = createNextRateLimiter({
  name: 'track',
  windowMs: 60 * 1000, // 1 minute
  limit: 120,
  message: 'Tracking telemetry rate limit exceeded.',
});

/**
 * 7. Mutation Limiter
 * For write operations (Articles, Categories, Worker Profile updates).
 * Max 60 requests per 15 minutes per IP.
 */
export const mutationLimiter = createNextRateLimiter({
  name: 'mutation',
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 60,
  message: 'Modification request limit exceeded. Please wait a moment before trying again.',
});

/**
 * 8. General API Limiter
 * General protection for public API queries.
 * Max 150 requests per minute per IP.
 */
export const generalApiLimiter = createNextRateLimiter({
  name: 'general',
  windowMs: 60 * 1000, // 1 minute
  limit: 150,
  message: 'Too many requests from this IP. Please slow down.',
});
