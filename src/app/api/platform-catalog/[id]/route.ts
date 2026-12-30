import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { PlatformCatalogUpdateSchema } from '@/schemas';
import { requireAdmin } from '@/server/utils/auth-check';
import { mutationLimiter } from '@/server/utils/rate-limit';
import { errorResponse, forbiddenResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/server/utils/response';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, context: RouteContext) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to update platforms.');
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = PlatformCatalogUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid platform data.');
    }

    const current = await prisma.platformCatalog.findUnique({ where: { id } });
    if (!current) return notFoundResponse('Platform not found.');

    if (parsed.data.name && parsed.data.name !== current.name) {
      const duplicate = await prisma.platformCatalog.findUnique({
        where: { name: parsed.data.name },
        select: { id: true },
      });
      if (duplicate) return errorResponse('A platform with this name already exists.');
    }

    const updated = await prisma.platformCatalog.update({
      where: { id },
      data: parsed.data,
    });
    return successResponse(updated, 'Platform updated.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to update platform.');
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to delete platforms.');
    }

    const { id } = await context.params;
    const existing = await prisma.platformCatalog.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return notFoundResponse('Platform not found.');

    await prisma.platformCatalog.delete({ where: { id } });
    return successResponse({ id }, 'Platform deleted.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to delete platform.');
  }
}
