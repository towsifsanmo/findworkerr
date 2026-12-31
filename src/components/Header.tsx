'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getNavLink = (hash: string) => {
    if (pathname === '/') {
      return hash;
    }
    return `/${hash}`;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    setIsMobileOpen(false);
    if (pathname === '/') {
      const el = document.querySelector(hash);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        history.pushState(null, '', hash);
      }
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#F4F4F4]/95 backdrop-blur-md border-b border-[#EBEBEB] shadow-xs'
            : 'bg-[#F4F4F4]/80 backdrop-blur-xs border-b border-transparent'
        }`}
        id="site-header"
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-9">
          <div className="h-[72px] flex items-center justify-between">
            {/* 1. Left: Monogram & Brand Identity */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 group select-none text-decoration-none"
              id="brand-logo-link"
              aria-label="GigFolio Home"
              onClick={(e) => {
                if (pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            
            >
              <Logo
                priority
                className="h-8 sm:h-9 md:h-10 lg:h-12 xl:h-14 2xl:h-16 transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </Link>

            {/* 2. Center: Capsule Navigation Trench */}
            <nav className="hidden md:flex items-center" aria-label="Main Navigation">
              <div className="flex items-center gap-1 
               px-3 py-1.5 ">
                <Link
                  href="/freelancers"
                  className={`px-3.5 py-1.5 text-md font-medium  transition-all duration-150 ${
                    pathname === '/freelancers' || pathname === '/freelancer'
                      ? 'bg-white font-semibold shadow-xs'
                      : 'text-zinc-600 hover:text-[#0F0F0F] hover:bg-zinc-100/70'
                  }`}
                  id="nav-link-freelancers"
                >
                  <span>Freelancers</span>
                </Link>
                <a
                  href={getNavLink('#roles')}
                  className="px-3.5 py-1.5 text-md font-medium text-zinc-600 hover:text-[#0F0F0F] hover:bg-zinc-100/70 transition-all duration-150"
                  id="nav-link-roles"
                  onClick={(e) => handleNavClick(e, '#roles')}
                >
                  <span>Services</span>
                </a>
                <a
                  href={getNavLink('#how-it-works')}
                  className="px-3.5 py-1.5 text-md font-medium text-zinc-600 hover:text-[#0F0F0F] hover:bg-zinc-100/70 transition-all duration-150"
                  id="nav-link-how"
                  onClick={(e) => handleNavClick(e, '#how-it-works')}
                >
                  <span>How It Works</span>
                </a>
                <a
                  href={getNavLink('#testimonials')}
                  className="px-3.5 py-1.5 text-md font-medium text-zinc-600 hover:text-[#0F0F0F] hover:bg-zinc-100/70 transition-all duration-150"
                  id="nav-link-stories"
                  onClick={(e) => handleNavClick(e, '#testimonials')}
                >
                  <span>Reviews</span>
                </a>
              </div>
            </nav>

            {/* 3. Right: Clean High-Conversion Auth Trigger */}
            <div className="flex items-center gap-3">
              {!user ? (
                <div className="flex items-center gap-2">
                  <Button
                    href="/signin"
                    variant="primary"
                    size="sm"
                    id="header-login-btn"
                    className="font-semibold"
                    icon={
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <line x1="7" y1="17" x2="17" y2="7"></line>
                        <polyline points="7 7 17 7 17 17"></polyline>
                      </svg>
                    }
                  >
                    Sign In
                  </Button>
                </div>
              ) : user.role === 'admin' ? (
                <Button
                  href="/admin"
                  variant="outline"
                  size="sm"
                  id="header-login-btn"
                  icon={
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    {user.image || user.avatar ? (
                      <img
                        src={user.image || user.avatar}
                        alt={user.name || 'Admin'}
                        className="w-4 h-4 object-cover"
                      />
                    ) : (
                      <span className="px-1 py-0.5 text-[10px] font-bold bg-[#504CFF]/10 text-[#504CFF]">
                        ADMIN
                      </span>
                    )}
                    <span>{user.name || 'Admin Panel'}</span>
                  </span>
                </Button>
              ) : (
                <Button
                  href="/dashboard"
                  variant="outline"
                  size="sm"
                  id="header-login-btn"
                  icon={
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <line x1="7" y1="17" x2="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    <img
                      src={user.avatar || '/assets/images/hero_craftsman.jpg'}
                      alt={user.name}
                      className="w-4 h-4 object-cover"
                    />
                    <span>Dashboard</span>
                  </span>
                </Button>
              )}

              {/* Mobile Hamburger Toggle */}
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="md:hidden flex-col gap-1 p-1.5"
                id="mobile-toggle"
                aria-label="Toggle Navigation Menu"
                aria-expanded={isMobileOpen}
                onClick={() => setIsMobileOpen(!isMobileOpen)}
              >
                <span
                  className={`block w-4 h-0.5 bg-slate-900 transition-transform duration-200 ${
                    isMobileOpen ? 'rotate-45 translate-y-1.5' : ''
                  }`}
                ></span>
                <span
                  className={`block w-4 h-0.5 bg-slate-900 transition-opacity duration-200 ${
                    isMobileOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                ></span>
                <span
                  className={`block w-4 h-0.5 bg-slate-900 transition-transform duration-200 ${
                    isMobileOpen ? '-rotate-45 -translate-y-1.5' : ''
                  }`}
                ></span>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-Down Navigation Drawer */}
        {isMobileOpen && (
          <div
            className="md:hidden border-t border-[#EBEBEB] bg-white/98 backdrop-blur-lg shadow-xl animate-fade-in"
            id="mobile-nav-drawer"
          >
            <div className="max-w-[1440px] mx-auto px-4 py-4 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                <span>GigFolio Directory</span>
                <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Direct Commerce
                </span>
              </div>

              <nav className="flex flex-col gap-1">
                <Link
                  href="/freelancers"
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    pathname === '/freelancers' || pathname === '/freelancer'
                      ? 'bg-zinc-100 text-[#0F0F0F] font-semibold'
                      : 'text-zinc-700 hover:bg-zinc-50'
                  }`}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <span>All Freelancers</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-zinc-200 text-zinc-700">
                    Talent
                  </span>
                </Link>
                <a
                  href={getNavLink('#roles')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                  onClick={(e) => handleNavClick(e, '#roles')}
                >
                  <span>Services</span>
                </a>
                <a
                  href={getNavLink('#how-it-works')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                  onClick={(e) => handleNavClick(e, '#how-it-works')}
                >
                  <span>How It Works</span>
                </a>
                <a
                  href={getNavLink('#testimonials')}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                  onClick={(e) => handleNavClick(e, '#testimonials')}
                >
                  <span>Reviews</span>
                </a>
              </nav>

              <div className="pt-3 border-t border-zinc-100 flex flex-col gap-2">
                {!user ? (
                  <>
                    <Button
                      href="/signin"
                      variant="outline"
                      fullWidth
                      onClick={() => setIsMobileOpen(false)}
                    >
                      Sign In
                    </Button>
                    <Button
                      href="/signup"
                      variant="primary"
                      fullWidth
                      onClick={() => setIsMobileOpen(false)}
                    >
                      Sign Up as Freelancer
                    </Button>
                  </>
                ) : user.role === 'admin' ? (
                  <>
                    <Button
                      href="/admin"
                      variant="primary"
                      fullWidth
                      onClick={() => setIsMobileOpen(false)}
                    >
                      Admin Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      fullWidth
                      onClick={() => {
                        setIsMobileOpen(false);
                        logout('/');
                      }}
                    >
                      Sign Out ({user.name})
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      href="/dashboard"
                      variant="primary"
                      fullWidth
                      onClick={() => setIsMobileOpen(false)}
                    >
                      Freelancer Dashboard
                    </Button>
                    {user.workerId && (
                      <Button
                        href={`/freelancer/${user.workerId}`}
                        variant="outline"
                        fullWidth
                        onClick={() => setIsMobileOpen(false)}
                      >
                        View My Public Profile
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      fullWidth
                      onClick={() => {
                        setIsMobileOpen(false);
                        logout('/');
                      }}
                    >
                      Sign Out ({user.name})
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
