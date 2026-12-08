import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/server/utils/auth-check';
import {
  successResponse,
  errorResponse,
  forbiddenResponse,
  notFoundResponse,
  serverErrorResponse,
} from '@/server/utils/response';
import { mutationLimiter } from '@/server/utils/rate-limit';

const UpdateFaqSchema = z.object({
  question: z.string().trim().min(3, 'Question must be at least 3 characters').max(500).optional(),
  answer: z.string().trim().min(3, 'Answer must be at least 3 characters').max(5000).optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const adminCheck = await requireAdmin();
    if (!adminCheck) {
      return forbiddenResponse('Administrator access required to update FAQs.');
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = UpdateFaqSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid FAQ update data.');
    }

    const existing = await prisma.faqItem.findUnique({ where: { id } });
    if (!existing) {
      return notFoundResponse('FAQ not found.');
    }

    const updated = await prisma.faqItem.update({
      where: { id },
      data: parsed.data,
    });

    return successResponse(updated, 'FAQ updated successfully.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to update FAQ.');
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const adminCheck = await requireAdmin();
    if (!adminCheck) {
      return forbiddenResponse('Administrator access required to delete FAQs.');
    }

    const { id } = await context.params;
    const existing = await prisma.faqItem.findUnique({ where: { id } });
    if (!existing) {
      return notFoundResponse('FAQ not found.');
    }

    await prisma.faqItem.delete({ where: { id } });
    return successResponse({ id }, 'FAQ deleted successfully.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to delete FAQ.');
  }
}
