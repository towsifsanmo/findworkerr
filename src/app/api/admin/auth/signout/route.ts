import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { ADMIN_SESSION_COOKIE } from '@/lib/admin-auth';
import { serverErrorResponse } from '@/server/utils/response';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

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

    res.cookies.set(ADMIN_SESSION_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });

    return res;
  } catch (err) {
    return serverErrorResponse(err, 'Failed to sign out admin session.');
  }
}
