import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { PlatformCatalogCreateSchema } from '@/schemas';
import { requireAdmin } from '@/server/utils/auth-check';
import { mutationLimiter } from '@/server/utils/rate-limit';
import { errorResponse, forbiddenResponse, serverErrorResponse, successResponse } from '@/server/utils/response';

export async function GET() {
  try {
    const platforms = await prisma.platformCatalog.findMany({
      orderBy: { name: 'asc' },
    });
    return successResponse(platforms);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to fetch platform catalog.');
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to create platforms.');
    }

    const body = await req.json();
    const parsed = PlatformCatalogCreateSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid platform data.');
    }

    const existing = await prisma.platformCatalog.findUnique({
      where: { name: parsed.data.name },
      select: { id: true },
    });
    if (existing) {
      return errorResponse('A platform with this name already exists.');
    }

    const created = await prisma.platformCatalog.create({ data: parsed.data });
    return successResponse(created, 'Platform created.', undefined, 201);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to create platform.');
  }
}
