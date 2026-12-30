'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  Users,
  FolderKanban,
  Layers,
  MessageSquare,
  FileText,
  HelpCircle,
  Globe,
  Settings,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Shield,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import type { User } from '@/types';
import { ADMIN_TAB_LABELS, type AdminTab } from './admin-types';

interface NavGroup {
  label: string;
  items: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    highlight?: boolean;
  }[];
}

interface AdminShellProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  adminUser: User | null;
  adminName: string;
  adminEmail: string;
  adminAvatar: string;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  onSignOut: () => void;
  counts: {
    freelancers: number;
    categories: number;
    platforms: number;
    pendingReviews: number;
    blogs: number;
    faqs: number;
  };
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminShell({
  activeTab,
  onSelectTab,
  adminUser,
  adminName,
  adminEmail,
  adminAvatar,
  isDropdownOpen,
  setIsDropdownOpen,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  onSignOut,
  counts,
  headerAction,
  children,
}: AdminShellProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen, setIsDropdownOpen]);

  const navGroups: NavGroup[] = [
    {
      label: 'Directory',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutGrid },
        { id: 'freelancers', label: 'Freelancers', icon: Users, count: counts.freelancers },
        { id: 'categories', label: 'Categories', icon: FolderKanban, count: counts.categories },
        { id: 'platforms', label: 'Platforms', icon: Layers, count: counts.platforms },
      ],
    },
    {
      label: 'Content',
      items: [
        {
          id: 'reviews',
          label: 'Reviews',
          icon: MessageSquare,
          count: counts.pendingReviews > 0 ? counts.pendingReviews : undefined,
          highlight: counts.pendingReviews > 0,
        },
        { id: 'blogs', label: 'Blogs', icon: FileText, count: counts.blogs },
        { id: 'faqs', label: 'FAQs', icon: HelpCircle, count: counts.faqs },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'visitors', label: 'Visitors', icon: Globe },
        { id: 'settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const avatarSrc = adminAvatar || adminUser?.avatar || adminUser?.image || '';
  const displayName = adminName || adminUser?.name || 'Admin';
  const displayEmail = adminEmail || adminUser?.email || 'admin@gigfolio.io';

  const handleNavClick = (tab: AdminTab) => {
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

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Admin Navigation">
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
                          item.highlight
                            ? 'text-amber-700 font-medium'
                            : isActive
                            ? 'text-slate-700'
                            : 'text-slate-400'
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
        <Link
          href="/"
          className="flex items-center justify-between h-9 px-2.5 rounded-md text-[13px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <span className="flex items-center gap-2.5">
            <ArrowUpRight className="w-4 h-4 text-slate-400" />
            <span>View site</span>
          </span>
        </Link>
        <button
          type="button"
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
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Open navigation"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0 whitespace-nowrap">
              <span className="text-slate-400">Admin</span>
              <span className="text-slate-300">/</span>
              <span className="font-medium text-slate-900 truncate">
                {ADMIN_TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                id="admin-topbar-user-btn"
                aria-label="Account menu"
                aria-expanded={isDropdownOpen}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 h-9 pl-1 pr-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-sm object-cover shrink-0"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-sm bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                )}
                <span className="hidden sm:inline text-[13px] font-medium text-slate-700 max-w-[140px] truncate">
                  {displayName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {isDropdownOpen && (
                <div
                  id="admin-user-dropdown-menu"
                  className="absolute right-0 mt-1.5 w-60 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-40"
                >
                  <div className="px-3 py-2.5 border-b border-slate-100">
                    <div className="text-[13px] font-medium text-slate-900 truncate">
                      {displayName}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {displayEmail}
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      className="w-full text-left px-3 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => {
                        onSelectTab('settings');
                        setIsDropdownOpen(false);
                      }}
                    >
                      Settings
                    </button>
                    <Link
                      href="/dashboard"
                      className="flex items-center justify-between px-3 py-1.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <span>Freelancer view</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  </div>
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      className="w-full text-left px-3 py-1.5 text-[13px] text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      onClick={() => {
                        setIsDropdownOpen(false);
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
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
