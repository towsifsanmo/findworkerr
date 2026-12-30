import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { ADMIN_SESSION_COOKIE, getAdminTokenFromRequest, isHttpsRequest } from '@/lib/admin-auth';
import { serverErrorResponse } from '@/server/utils/response';

export async function POST(req: NextRequest) {
  try {
    const token = await getAdminTokenFromRequest();

    if (token) {
      await prisma.adminSession.deleteMany({
        where: { token },
      }).catch(() => {});
    }

    const res = NextResponse.json(
      {
        success: true,
        message: 'Admin signed out successfully.',
      },
      { status: 200 }
    );

    const isHttps = isHttpsRequest(req.headers, req.nextUrl.protocol);
    res.cookies.set(ADMIN_SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      partitioned: isHttps,
      path: '/',
      maxAge: 0,
    });

    return res;
  } catch (err) {
    return serverErrorResponse(err, 'Failed to sign out admin session.');
  }
}
