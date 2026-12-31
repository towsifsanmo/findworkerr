import type {
  Worker,
  Review,
  PlatformStats,
  User,
  BlogArticle,
  CategoryItem,
  VisitorItem,
  VisitorStats,
  FaqItem,
  PlatformCatalog,
} from '@/types';

export type AdminTab =
  | 'overview'
  | 'freelancers'
  | 'categories'
  | 'platforms'
  | 'reviews'
  | 'blogs'
  | 'faqs'
  | 'visitors'
  | 'settings';

export const ADMIN_TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Overview',
  freelancers: 'Freelancers',
  categories: 'Categories',
  platforms: 'Platforms',
  reviews: 'Reviews',
  blogs: 'Blogs',
  faqs: 'FAQs',
  visitors: 'Visitors',
  settings: 'Settings',
};

export interface EditWorkerFormState {
  name: string;
  trade: string;
  craftTitle: string;
  image: string;
  badge: string;
  badgeLabel: string;
  hourlyRate: number;
  location: string;
  experienceYears: number;
  availability: string;
  workPreference: string;
  responseTime: string;
  language: string;
  email: string;
  phone: string;
  website: string;
  bio: string;
  about: string;
  guarantee: string;
  skillsStr: string;
  certificationsStr: string;
  status: 'published' | 'draft';
  featured: boolean;
}

export interface CategoryFormState {
  name: string;
  description: string;
  icon: string;
  image: string;
}

export interface BlogFormState {
  title: string;
  category: string;
  standfirst: string;
  heroImage: string;
  caption: string;
  authorId: string;
  readMinutes: number;
  tagsStr: string;
  proseHtml: string;
  status: 'published' | 'draft';
}

export interface PlatformCatalogFormState {
  name: string;
  logo: string;
}

export function resolveAssetUrl(src?: string | null, fallback = '/assets/images/hero_craftsman.jpg'): string {
  if (!src || !src.trim()) return fallback;
  if (src.startsWith('assets/')) return `/${src}`;
  return src;
}

export function formatDurationCompact(seconds: number): string {
  if (!seconds || seconds <= 0) return '0s';
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
}

export function formatRelativeTime(dateStr: string): string {
  if (!dateStr) return '—';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  if (diffSecs < 60) return 'Just now';
  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function isVisitorRecentlyActive(lastActiveAt: string): boolean {
  if (!lastActiveAt) return false;
  return Date.now() - new Date(lastActiveAt).getTime() <= 5 * 60 * 1000;
}

export interface AdminDataSnapshot {
  stats: PlatformStats | null;
  workersList: Worker[];
  categoriesList: CategoryItem[];
  platformCatalog: PlatformCatalog[];
  reviewsList: Review[];
  articlesList: BlogArticle[];
  faqsList: FaqItem[];
  visitorStats: VisitorStats | null;
  visitorsList: VisitorItem[];
  adminUser: User | null;
}

export const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 transition-colors';

export const textareaCls =
  'w-full px-3 py-2 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 transition-colors resize-y';

export const selectCls =
  'w-full h-9 px-2.5 rounded-md border border-slate-200 bg-white text-[13px] text-slate-900 focus:outline-none focus:border-slate-900 transition-colors';

export const labelCls = 'block text-xs font-medium text-slate-700 mb-1.5';

export const btnPrimaryCls =
  'gf-btn inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-none border border-solid border-[#504CFF] bg-[#504CFF] hover:bg-[#403BEE] hover:border-[#403BEE] active:bg-[#322DC8] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const btnSecondaryCls =
  'gf-btn inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-none border border-solid border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const btnGhostSmCls =
  'gf-btn inline-flex items-center justify-center gap-1 h-7 px-2 rounded-none text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';

export const btnDangerSmCls =
  'gf-btn inline-flex items-center justify-center gap-1 h-7 px-2 rounded-none text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50';
