import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import {
  ADMIN_SESSION_COOKIE,
  generateAdminToken,
  getAdminSessionExpiry,
  isHttpsRequest,
  verifyAdminPassword,
} from '@/lib/admin-auth';
import { errorResponse, serverErrorResponse } from '@/server/utils/response';
import { authLimiter } from '@/server/utils/rate-limit';

const AdminSigninSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid admin email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await authLimiter(req);
    if (rateLimited) return rateLimited;

    const body = await req.json();
    const parsed = AdminSigninSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Please enter both email and password.', 400);
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const { password } = parsed.data;

    // Query ONLY the dedicated Admin table (never the regular User table)
    const admin = await prisma.admin.findUnique({
      where: { email: cleanEmail },
    });

    if (!admin || !verifyAdminPassword(password, admin.password)) {
      return errorResponse('Invalid administrator email or password.', 401);
    }

    const token = generateAdminToken();
    const expiresAt = getAdminSessionExpiry();

    const ipAddress =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      null;
    const userAgent = req.headers.get('user-agent') || null;

    await prisma.adminSession.create({
      data: {
        adminId: admin.id,
        token,
        expiresAt,
        ipAddress,
        userAgent,
      },
    });

    const adminPayload = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: 'admin' as const,
      image: admin.image || '/assets/images/hero_craftsman.jpg',
      avatar: admin.image || '/assets/images/hero_craftsman.jpg',
    };

    const isHttps = isHttpsRequest(req.headers, req.nextUrl.protocol);

    const res = NextResponse.json(
      {
        success: true,
        message: 'Admin signed in successfully.',
        user: adminPayload,
        token,
      },
      { status: 200 }
    );

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      path: '/',
      expires: expiresAt,
      secure: isHttps,
      partitioned: isHttps,
    });

    return res;
  } catch (err) {
    return serverErrorResponse(err, 'Internal error during admin authentication.');
  }
}
