import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { serverErrorResponse } from '@/server/utils/response';
import { isHttpsRequest } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    try {
      await auth.api.signOut({
        asResponse: true,
        headers: req.headers,
      });
    } catch {
      // Proceed to clear cookies even if session is already expired/missing
    }

    const nextResponse = NextResponse.json(
      {
        success: true,
        message: 'Signed out successfully.',
      },
      { status: 200 }
    );

    const isHttps = isHttpsRequest(req.headers, req.nextUrl?.protocol);
    const cookieOpts = {
      path: '/',
      httpOnly: true,
      sameSite: (isHttps ? 'none' : 'lax') as 'none' | 'lax',
      secure: isHttps,
      partitioned: isHttps,
      maxAge: 0,
    };

    nextResponse.cookies.set('better-auth.session_token', '', cookieOpts);
    nextResponse.cookies.set('better-auth.session_data', '', cookieOpts);
    nextResponse.cookies.set('better-auth.dont_remember', '', cookieOpts);

    return nextResponse;
  } catch (err) {
    return serverErrorResponse(err, 'Failed to sign out session.');
  }
}

