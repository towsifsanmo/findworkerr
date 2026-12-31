'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';

export const Footer: React.FC = () => {
  const pathname = usePathname();

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getNavLink = (hash: string) => (pathname === '/' ? hash : `/${hash}`);

  return (
    <footer className="admin-modern-shell w-full bg-white text-slate-900 border-t border-slate-200/90">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-9">
        {/* Main Grid */}
        <div className="py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <Link
              href="/"
              className="inline-flex items-center select-none mb-5"
              aria-label="GigFolio Home"
            >
              <Logo className="h-9 sm:h-10" />
            </Link>

            <p className="text-sm text-slate-600 leading-relaxed max-w-sm mb-7">
              A portfolio-first directory connecting teams with independent talent—directly, with zero commission.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                href="/signup"
                id="footer-signup-btn"
                variant="primary"
                size="sm"
                icon={<ArrowUpRight className="w-3.5 h-3.5" />}
              >
                Join as freelancer
              </Button>
              <Button
                href="/signin"
                id="footer-login-btn"
                variant="outline"
                size="sm"
              >
                Sign in
              </Button>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 lg:pl-12">
            <div>
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-4">
                Categories
              </h5>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/freelancers?category=Web+Development"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Web Development
                  </Link>
                </li>
                <li>
                  <Link
                    href="/freelancers?category=UI%2FUX+Design"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    UI/UX Design
                  </Link>
                </li>
                <li>
                  <Link
                    href="/freelancers?category=Software+Development"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Software Development
                  </Link>
                </li>
                <li>
                  <Link
                    href="/freelancers?category=Brand+Strategy"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Brand Strategy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/freelancers?category=Content+Writing"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Content Writing
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-4">
                Explore
              </h5>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/freelancers"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Directory
                  </Link>
                </li>
                <li>
                  <a
                    href={getNavLink('#how-it-works')}
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    How it works
                  </a>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <a
                    href={getNavLink('#faq')}
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    FAQs
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-4">
                Company
              </h5>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href={getNavLink('#testimonials')}
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Client reviews
                  </a>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Create profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signin"
                    className="text-slate-600 hover:text-slate-950 transition-colors"
                  >
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Baseline */}
        <div className="py-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="text-xs text-slate-500 m-0">
            &copy; {new Date().getFullYear()} GigFolio. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="text-slate-500 hover:text-slate-900 transition-colors"
            >
              Privacy
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleScrollTop}
              id="footer-back-to-top"
              aria-label="Return to top of page"
              icon={<ArrowUp className="w-3.5 h-3.5" />}
            >
              Back to top
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
};
