import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { successResponse, forbiddenResponse, errorResponse, serverErrorResponse } from '@/server/utils/response';
import { requireFreelancerOrAdmin } from '@/server/utils/auth-check';
import { PlatformLinkSchema } from '@/schemas';
import { mutationLimiter } from '@/server/utils/rate-limit';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const links = await prisma.platformLink.findMany({
      where: { workerId: id },
      orderBy: { createdAt: 'asc' },
      include: { catalogPlatform: true },
    });
    return successResponse(links);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to fetch platform links.');
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const { id } = await context.params;
    const authResult = await requireFreelancerOrAdmin(id);
    if (!authResult) {
      return forbiddenResponse('Not authorized to modify platform links for this profile.');
    }

    const body = await req.json();
    const parsed = PlatformLinkSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid platform link data.');
    }

    const data = parsed.data;
    const catalogPlatform = await prisma.platformCatalog.findUnique({
      where: { id: data.catalogPlatformId },
    });
    if (!catalogPlatform) {
      return errorResponse('The selected platform is no longer available.');
    }
    const existingLink = await prisma.platformLink.findFirst({
      where: { workerId: id, catalogPlatformId: catalogPlatform.id },
      select: { id: true },
    });
    if (existingLink && existingLink.id !== data.id) {
      return errorResponse('This platform is already linked to the freelancer profile.');
    }

    const platformData = {
      catalogPlatformId: catalogPlatform.id,
      name: catalogPlatform.name,
      icon: `catalog:${catalogPlatform.id}`,
      url: data.url,
      badge: data.badge,
      actionText: data.actionText,
      active: data.active,
    };

    if (data.id) {
      // Update existing
      const updated = await prisma.platformLink.update({
        where: { id: data.id, workerId: id },
        data: platformData,
        include: { catalogPlatform: true },
      });
      return successResponse(updated, 'Platform link updated.');
    }

    // Create new
    const created = await prisma.platformLink.create({
      data: {
        workerId: id,
        ...platformData,
      },
      include: { catalogPlatform: true },
    });
    return successResponse(created, 'Platform link added.', undefined, 201);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to save platform link.');
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const { id } = await context.params;
    const authResult = await requireFreelancerOrAdmin(id);
    if (!authResult) {
      return forbiddenResponse('Not authorized to delete platform links for this profile.');
    }

    const { searchParams } = new URL(req.url);
    const linkId = searchParams.get('linkId');
    if (!linkId) {
      return errorResponse('linkId query parameter is required.');
    }

    await prisma.platformLink.deleteMany({
      where: { id: linkId, workerId: id },
    });

    return successResponse({ id: linkId }, 'Platform link deleted.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to delete platform link.');
  }
}
