import { NextRequest } from 'next/server';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '@/server/services/category.service';
import { successResponse, forbiddenResponse, errorResponse, notFoundResponse, serverErrorResponse } from '@/server/utils/response';
import { requireAdmin } from '@/server/utils/auth-check';
import { CategoryCreateSchema, CategoryUpdateSchema } from '@/schemas';
import { mutationLimiter } from '@/server/utils/rate-limit';

export async function GET() {
  try {
    const categories = await getAllCategories();
    return successResponse(categories);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to fetch categories.');
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to create categories.');
    }

    const body = await req.json();
    const parsed = CategoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid category data.');
    }

    const created = await createCategory(
      parsed.data.name,
      parsed.data.description,
      parsed.data.icon,
      parsed.data.image,
    );
    return successResponse(created, 'Category created.', undefined, 201);
  } catch (err) {
    return serverErrorResponse(err, 'Failed to create category.');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to update categories.');
    }

    const body = await req.json();
    const target = body.id || body.name;
    if (!target) {
      return errorResponse('Category ID or Name is required.');
    }

    const parsed = CategoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message || 'Invalid category data.');
    }

    const updated = await updateCategory(target, parsed.data);
    if (!updated) {
      return notFoundResponse('Category not found or could not be updated.');
    }

    return successResponse(updated, 'Category updated.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to update category.');
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const rateLimited = await mutationLimiter(req);
    if (rateLimited) return rateLimited;

    const admin = await requireAdmin();
    if (!admin) {
      return forbiddenResponse('Administrator privileges required to delete categories.');
    }

    const { searchParams } = new URL(req.url);
    const target = searchParams.get('name') || searchParams.get('id');
    if (!target) {
      return errorResponse('Category name or ID parameter required.');
    }

    const deleted = await deleteCategory(target);
    if (!deleted) {
      return errorResponse('Category not found or could not be removed.');
    }

    return successResponse({ target }, 'Category removed.');
  } catch (err) {
    return serverErrorResponse(err, 'Failed to delete category.');
  }
}
