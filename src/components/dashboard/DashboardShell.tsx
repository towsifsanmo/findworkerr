'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  UserCircle,
  Layers,
  Briefcase,
  Sparkles,
  Award,
  MessageSquare,
  Settings,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Globe,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import type { Worker, User } from '@/types';
import { resolveAssetUrl } from '@/components/admin/admin-types';

export type DashboardTab =
  | 'overview'
  | 'profile'
  | 'platforms'
  | 'portfolio'
  | 'skills'
  | 'experience'
  | 'reviews'
  | 'settings';

export const DASHBOARD_TAB_LABELS: Record<DashboardTab, string> = {
  overview: 'Overview',
  profile: 'Profile',
  platforms: 'Platforms',
  portfolio: 'Portfolio',
  skills: 'Skills',
  experience: 'Experience',
  reviews: 'Reviews',
  settings: 'Settings',
};

interface NavGroup {
  label: string;
  items: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[];
}

interface DashboardShellProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  user: User;
  worker: Worker | null;
  isUserMenuOpen: boolean;
  setIsUserMenuOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  onTogglePublication: () => void;
  onSignOut: () => void;
  counts: {
    platforms: number;
    portfolio: number;
    skills: number;
    experience: number;
    reviews: number;
  };
  children: React.ReactNode;
}

export function DashboardShell({
  activeTab,
  onSelectTab,
  user,
  worker,
  isUserMenuOpen,
  setIsUserMenuOpen,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  onTogglePublication,
  onSignOut,
  counts,
  children,
}: DashboardShellProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isUserMenuOpen, setIsUserMenuOpen]);

  const navGroups: NavGroup[] = [
    {
      label: 'Studio',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutGrid },
        { id: 'profile', label: 'Profile', icon: UserCircle },
        { id: 'platforms', label: 'Platforms', icon: Layers, count: counts.platforms },
        { id: 'portfolio', label: 'Portfolio', icon: Briefcase, count: counts.portfolio },
      ],
    },
    {
      label: 'Details',
      items: [
        { id: 'skills', label: 'Skills', icon: Sparkles, count: counts.skills },
        { id: 'experience', label: 'Experience', icon: Award, count: counts.experience },
        { id: 'reviews', label: 'Reviews', icon: MessageSquare, count: counts.reviews },
      ],
    },
    {
      label: 'Account',
      items: [{ id: 'settings', label: 'Settings', icon: Settings }],
    },
  ];

  const isPublished = worker?.status !== 'draft';
  const displayName = worker?.name || user.name || 'Freelancer';
  const avatarSrc = resolveAssetUrl(worker?.image || user.avatar || user.image);
  const publicHref = worker?.id ? `/freelancer/${encodeURIComponent(worker.id)}` : '/';

  const handleNavClick = (tab: DashboardTab) => {
    onSelectTab(tab);
    setIsMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <Link href="/" className="flex items-center whitespace-nowrap shrink-0" aria-label="GigFolio Home">
          <Logo priority className="h-7" />
        </Link>
        <button
          type="button"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close navigation"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Studio Navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-400">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between h-9 px-2.5 rounded-md text-[13px] transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-medium'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-normal'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span
                        className={`text-xs tabular-nums ${
                          isActive ? 'text-slate-700' : 'text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-0.5 shrink-0">
        {worker?.id && (
          <Link
            href={publicHref}
            target="_blank"
            className="flex items-center justify-between h-9 px-2.5 rounded-md text-[13px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <ArrowUpRight className="w-4 h-4 text-slate-400" />
              <span>Public profile</span>
            </span>
          </Link>
        )}
        <Link
          href="/"
          className="flex items-center gap-2.5 h-9 px-2.5 rounded-md text-[13px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-slate-400" />
          <span>Directory</span>
        </Link>
        <button
          type="button"
          id="btn-sidebar-logout"
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 h-9 px-2.5 rounded-md text-[13px] text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-slate-400" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-modern-shell min-h-screen bg-[#F8F9FB] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/35"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              id="dash-menu-toggle"
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Open navigation"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0 whitespace-nowrap">
              <span className="text-slate-400">Dashboard</span>
              <span className="text-slate-300">/</span>
              <span className="font-medium text-slate-900 truncate">
                {DASHBOARD_TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {worker && (
              <button
                type="button"
                onClick={onTogglePublication}
                className={`hidden sm:inline-flex items-center h-9 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isPublished ? 'text-emerald-700' : 'text-amber-700'
                }`}
                title="Toggle profile visibility"
              >
                {isPublished ? 'Published' : 'Draft'}
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={isUserMenuOpen}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 h-9 pl-1 pr-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <img
                  src={avatarSrc}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-sm object-cover shrink-0 bg-slate-100"
                />
                <span className="hidden sm:inline text-[13px] font-medium text-slate-700 max-w-[140px] truncate">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-60 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-40">
                  <div className="px-3 py-2.5 border-b border-slate-100">
                    <div className="text-[13px] font-medium text-slate-900 truncate">
                      {displayName}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {user.email}
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      className="w-full text-left px-3 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => {
                        onSelectTab('profile');
                        setIsUserMenuOpen(false);
                      }}
                    >
                      Edit profile
                    </button>
                    <button
                      type="button"
                      className="w-full text-left px-3 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => {
                        onSelectTab('settings');
                        setIsUserMenuOpen(false);
                      }}
                    >
                      Settings
                    </button>
                    {worker?.id && (
                      <Link
                        href={publicHref}
                        target="_blank"
                        className="flex items-center justify-between px-3 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <span>Public profile</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                      </Link>
                    )}
                  </div>
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      id="btn-dropdown-logout"
                      className="w-full text-left px-3 py-1.5 text-[13px] text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onSignOut();
                      }}
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
