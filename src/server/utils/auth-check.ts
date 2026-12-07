import { headers } from 'next/headers';
import { auth } from '@/lib/auth-server';
import { getAdminSessionFromCookie } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';

export async function getServerSession() {
  try {
    const headerList = await headers();
    const session = await auth.api.getSession({
      headers: headerList,
    });
    return session;
  } catch (error) {
    return null;
  }
}

export async function requireAuth() {
  const session = await getServerSession();
  if (!session || !session.user) {
    return null;
  }
  return session;
}

export async function requireAdmin() {
  const adminSession = await getAdminSessionFromCookie();
  if (adminSession && adminSession.admin) {
    return {
      session: adminSession,
      user: {
        id: adminSession.admin.id,
        role: 'admin',
        email: adminSession.admin.email,
        name: adminSession.admin.name,
        workerProfileId: null as string | null,
      },
    };
  }

  return null;
}

export async function requireFreelancerOrAdmin(allowedWorkerId?: string) {
  const adminCheck = await requireAdmin();
  if (adminCheck) {
    return { session: adminCheck.session, user: adminCheck.user, isAdmin: true };
  }

  const session = await getServerSession();
  if (!session || !session.user) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, email: true, name: true, workerProfileId: true },
  });

  if (!dbUser) return null;

  if (allowedWorkerId && dbUser.workerProfileId && dbUser.workerProfileId !== allowedWorkerId) {
    return null;
  }

  return { session, user: dbUser, isAdmin: false };
}
