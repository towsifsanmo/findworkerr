import { NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/server/utils/auth-check';
import {
  successResponse,
  errorResponse,
  forbiddenResponse,
  serverErrorResponse,
} from '@/server/utils/response';
import { mutationLimiter } from '@/server/utils/rate-limit';

export const dynamic = 'force-dynamic';

const CreateFaqSchema = z.object({
  question: z.string().trim().min(3, 'Question must be at least 3 characters').max(500),
  answer: z.string().trim().min(3, 'Answer must be at least 3 characters').max(5000),
  sortOrder: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get('includeInactive') === 'true';
    if (includeInactive) {
      const adminCheck = await requireAdmin();
      if (!adminCheck) {
        return forbiddenResponse('Administrator access required to view inactive FAQs.');
      }
    }

    const faqs = await prisma.faqItem.findMany({
      where: includeInactive ? undefined : { active: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return successResponse(faqs);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to fetch FAQs.');
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const adminCheck = await requireAdmin();
    if (!adminCheck) {
      return forbiddenResponse('Administrator access required to create FAQs.');
    }

    const body = await req.json();
    const parsed = CreateFaqSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid FAQ data.');
    }

    const created = await prisma.faqItem.create({
      data: {
        question: parsed.data.question,
        answer: parsed.data.answer,
        sortOrder: parsed.data.sortOrder,
        active: parsed.data.active,
      },
    });

    return successResponse(created, 'FAQ created successfully.', undefined, 201);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to create FAQ.');
  }
}
