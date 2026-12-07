import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/server/utils/auth-check';
import { hashAdminPassword, verifyAdminPassword } from '@/lib/admin-auth';
import {
  successResponse,
  forbiddenResponse,
  errorResponse,
  serverErrorResponse,
} from '@/server/utils/response';
import { AdminCredentialsSchema } from '@/schemas';
import { authLimiter } from '@/server/utils/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await authLimiter(req);
    if (rateLimited) return rateLimited;

    const adminCheck = await requireAdmin();
    if (!adminCheck) {
      return forbiddenResponse('Administrator privileges required to update admin credentials.');
    }

    const body = await req.json();
    const parsed = AdminCredentialsSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid admin credentials payload.');
    }

    const dbAdmin = await prisma.admin.findUnique({
      where: { id: adminCheck.user.id },
    });

    if (!dbAdmin) {
      return forbiddenResponse('Administrator account not found.');
    }

    const { currentPassword, newEmail, newName, newPassword, newImage } = parsed.data;
    const updates: { name?: string; email?: string; image?: string; password?: string } = {};

    if (newPassword && newPassword.trim()) {
      if (!currentPassword || !verifyAdminPassword(currentPassword, dbAdmin.password)) {
        return errorResponse('Current administrator password is incorrect.', 401);
      }
      updates.password = hashAdminPassword(newPassword.trim());
    } else if (currentPassword && currentPassword.trim()) {
      if (!verifyAdminPassword(currentPassword, dbAdmin.password)) {
        return errorResponse('Current administrator password is incorrect.', 401);
      }
    }

    if (newName && newName.trim()) {
      updates.name = newName.trim();
    }
    if (newImage !== undefined) {
      updates.image = newImage.trim();
    }
    if (newEmail && newEmail.trim().toLowerCase() !== dbAdmin.email.toLowerCase()) {
      const cleanEmail = newEmail.trim().toLowerCase();
      const existing = await prisma.admin.findFirst({
        where: { email: cleanEmail, NOT: { id: dbAdmin.id } },
      });
      if (existing) {
        return errorResponse('An administrator account with this email already exists.');
      }
      updates.email = cleanEmail;
    }

    let updatedAdmin = dbAdmin;
    if (Object.keys(updates).length > 0) {
      updatedAdmin = await prisma.admin.update({
        where: { id: dbAdmin.id },
        data: updates,
      });
    }

    return successResponse(
      {
        id: updatedAdmin.id,
        email: updatedAdmin.email,
        name: updatedAdmin.name,
        role: 'admin',
        image: updatedAdmin.image || '/assets/images/hero_craftsman.jpg',
        avatar: updatedAdmin.image || '/assets/images/hero_craftsman.jpg',
      },
      'Admin profile updated successfully.'
    );
  } catch (err) {
    return serverErrorResponse(err, 'Failed to update admin credentials.');
  }
}
