import { getAdminSessionFromCookie } from '@/lib/admin-auth';
import { successResponse, unauthorizedResponse, serverErrorResponse } from '@/server/utils/response';

export async function GET() {
  try {
    const session = await getAdminSessionFromCookie();
    if (!session || !session.admin) {
      return unauthorizedResponse('Admin authentication required.');
    }

    const { admin } = session;

    return successResponse({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: 'admin',
      image: admin.image || '/assets/images/hero_craftsman.jpg',
      avatar: admin.image || '/assets/images/hero_craftsman.jpg',
      createdAt: admin.createdAt.toISOString(),
    });
  } catch (err) {
    return serverErrorResponse(err, 'Failed to fetch admin session.');
  }
}
