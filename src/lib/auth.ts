import { User } from '@/types';
import { apiGetCurrentUser, apiUpdateCredentials } from './api-client';

const STORAGE_SESSION = 'gigfolio_auth_session';
const STORAGE_ADMIN_SESSION = 'gigfolio_admin_session';
const STORAGE_ADMIN_TOKEN = 'gigfolio_admin_token';

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(STORAGE_ADMIN_TOKEN) || localStorage.getItem(STORAGE_ADMIN_TOKEN);
  } catch (e) {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!token) {
      sessionStorage.removeItem(STORAGE_ADMIN_TOKEN);
      localStorage.removeItem(STORAGE_ADMIN_TOKEN);
    } else {
      sessionStorage.setItem(STORAGE_ADMIN_TOKEN, token);
      localStorage.setItem(STORAGE_ADMIN_TOKEN, token);
    }
  } catch (e) {}
}

export function getCurrentAdmin(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_ADMIN_SESSION);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function setCurrentAdminSession(admin: User | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (!admin) {
      localStorage.removeItem(STORAGE_ADMIN_SESSION);
    } else {
      localStorage.setItem(STORAGE_ADMIN_SESSION, JSON.stringify(admin));
    }
    return true;
  } catch (e) {
    return false;
  }
}

export async function adminLogin(email?: string, password?: string): Promise<{ success: boolean; message?: string; user?: User }> {
  if (!email || !password) {
    return { success: false, message: 'Please enter both email and password.' };
  }

  try {
    const res = await fetch('/api/admin/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password: password.trim() }),
      credentials: 'include',
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      return {
        success: false,
        message: data?.error || data?.message || 'Invalid administrator email or password.',
      };
    }

    const adminUser: User = data.user;
    if (data.token) {
      setAdminToken(data.token);
    }
    setCurrentAdminSession(adminUser);
    return { success: true, user: adminUser };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Admin authentication error.' };
  }
}

export async function adminLogout(redirectTo = '/admin-login'): Promise<void> {
  try {
    const token = getAdminToken();
    await fetch('/api/admin/auth/signout', {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
  } catch (e) {}
  setAdminToken(null);
  setCurrentAdminSession(null);
  if (typeof window !== 'undefined') {
    if (redirectTo) {
      window.location.href = redirectTo;
    } else {
      window.location.reload();
    }
  }
}

export async function syncAdminSessionFromBackend(): Promise<User | null> {
  try {
    const token = getAdminToken();
    const res = await fetch('/api/admin/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      setAdminToken(null);
      setCurrentAdminSession(null);
      return null;
    }
    const json = await res.json().catch(() => null);
    const adminUser = json?.data || null;
    setCurrentAdminSession(adminUser);
    return adminUser;
  } catch (e) {
    return null;
  }
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_SESSION);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function setCurrentSession(user: User | null): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (!user) {
      localStorage.removeItem(STORAGE_SESSION);
    } else {
      localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
    }
    dispatchAuthChange();
    return true;
  } catch (e) {
    return false;
  }
}

export function dispatchAuthChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gigfolio:auth-changed', { detail: { user: getCurrentUser() } }));
  }
}

export async function login(email?: string, password?: string): Promise<{ success: boolean; message?: string; user?: User }> {
  if (!email || !password) {
    return { success: false, message: 'Please enter both email and password.' };
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = password.trim();

  try {
    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: cleanPass }),
      credentials: 'include',
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      return {
        success: false,
        message: data?.error || data?.message || 'Invalid email or password.',
      };
    }

    const sessionUser: User = data.user;
    setCurrentSession(sessionUser);
    return { success: true, user: sessionUser };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Authentication error.' };
  }
}

export interface SignupFormData {
  name: string;
  email: string;
  password?: string;
  trade?: string;
  craftTitle?: string;
  experience?: number | string;
  location?: string;
  bio?: string;
  skills?: string | string[];
  image?: string;
}

export async function signupFreelancer(formData: SignupFormData): Promise<{ success: boolean; message?: string; user?: User; worker?: any }> {
  if (!formData || !formData.email || !formData.password || !formData.name) {
    return { success: false, message: 'Please fill out all required fields.' };
  }

  try {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
      credentials: 'include',
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      return {
        success: false,
        message: data?.error || data?.message || 'Registration failed.',
      };
    }

    const sessionUser: User = data.user;
    setCurrentSession(sessionUser);
    return { success: true, user: sessionUser, worker: data.worker };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Error registering freelancer.' };
  }
}

export async function logout(redirectTo = '/'): Promise<void> {
  try {
    await fetch('/api/auth/signout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch (e) {}
  setCurrentSession(null);
  if (typeof window !== 'undefined') {
    if (redirectTo) {
      window.location.href = redirectTo;
    } else {
      window.location.reload();
    }
  }
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  const res = await apiUpdateCredentials({
    currentPassword,
    newPassword,
  });
  return res;
}

export function isLoggedIn(): boolean {
  return !!getCurrentUser();
}

export function isAdmin(): boolean {
  const u = getCurrentUser();
  return !!u && u.role === 'admin';
}

export function isFreelancer(): boolean {
  const u = getCurrentUser();
  return !!u && u.role === 'freelancer';
}

export async function updateAdminCredentials(data: {
  currentPassword?: string;
  newEmail?: string;
  newPassword?: string;
  newName?: string;
  newImage?: string;
}): Promise<{ success: boolean; message: string; user?: User }> {
  try {
    const token = getAdminToken();
    const res = await fetch('/api/admin/auth/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        newEmail: data.newEmail,
        newName: data.newName,
        newPassword: data.newPassword,
        newImage: data.newImage,
        adminUpdate: true,
      }),
    });

    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return {
        success: false,
        message: json?.error || json?.message || 'Failed to update admin credentials.',
      };
    }

    const updatedUser = json.data as User;
    if (updatedUser) {
      setCurrentAdminSession(updatedUser);
    }

    return {
      success: true,
      message: json.message || 'Admin profile updated successfully.',
      user: updatedUser,
    };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Error updating admin credentials.' };
  }
}

export async function syncSessionFromBackend(): Promise<User | null> {
  const dbUser = await apiGetCurrentUser();
  if (dbUser) {
    setCurrentSession(dbUser);
  } else {
    setCurrentSession(null);
  }
  return dbUser;
}
