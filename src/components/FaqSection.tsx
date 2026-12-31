'use client';

import React, { useState, useMemo } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FaqItem } from '@/types';

interface FaqSectionProps {
  faqs: FaqItem[];
  isLoading: boolean;
}

export function FaqSection({ faqs, isLoading }: FaqSectionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => {
    const firstKey = faqs[0]?.id ?? '0';
    return new Set([firstKey]);
  });

  // Auto-open the first item once dynamic FAQs arrive if nothing has been toggled yet
  const [hasInteracted, setHasInteracted] = useState(false);

  const effectiveOpenIds = useMemo(() => {
    if (hasInteracted) return openIds;
    if (faqs.length > 0) {
      return new Set([faqs[0].id || '0']);
    }
    return new Set<string>();
  }, [hasInteracted, openIds, faqs]);

  const toggleItem = (key: string) => {
    setHasInteracted(true);
    setOpenIds((prev) => {
      const base = hasInteracted ? new Set(prev) : new Set(effectiveOpenIds);
      if (base.has(key)) {
        base.delete(key);
      } else {
        base.clear();
        base.add(key);
      }
      return base;
    });
  };

  return (
    <section
      id="faq"
      className="admin-modern-shell bg-[#F4F4F4] border-t border-black/[0.06] py-20 sm:py-24 lg:py-28 scroll-mt-20"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* LEFT EDITORIAL COLUMN */}
          <div className="lg:col-span-5 lg:sticky lg:top-[112px]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#504CFF] mb-3">
              Common questions
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] text-slate-900 leading-[1.1] mb-4">
              Everything you need to know
            </h2>

            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-md mb-8">
              Clear answers on discovering independent talent, working with 0% commission, and showcasing your portfolio on GigFolio.
            </p>

            {/* Minimal Directory Card */}
            <div className="bg-white border border-slate-200/90 rounded-none p-6 max-w-md shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <h3 className="text-sm font-semibold text-slate-900 leading-snug mb-2">
                Ready to explore?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-5">
                Browse curated specialist profiles or publish your own portfolio page with zero platform fees.
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  href="/freelancers"
                  variant="primary"
                  size="sm"
                  icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                >
                  Browse directory
                </Button>
                <Button
                  href="/signup"
                  variant="outline"
                  size="sm"
                >
                  Create profile
                </Button>
              </div>
            </div>
          </div>

          {/* RIGHT ACCORDION COLUMN */}
          <div className="lg:col-span-7">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={`faq-skel-${idx}`}
                    className="bg-white border border-slate-200/90 rounded-none px-5 sm:px-6 py-5 animate-pulse"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-6 h-3.5 rounded-none bg-slate-200 shrink-0" />
                      <div
                        className="h-4 rounded-none bg-slate-200 flex-1"
                        style={{ maxWidth: `${58 + (idx % 3) * 14}%` }}
                      />
                      <div className="w-9 h-9 rounded-none bg-slate-100 shrink-0 ml-auto" />
                    </div>
                  </div>
                ))}
              </div>
            ) : faqs.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-none py-16 px-6 text-center">
                <p className="text-sm font-semibold text-slate-900 mb-1">
                  No FAQs available yet
                </p>
                <p className="text-xs text-slate-500">
                  Check back soon for answers to common questions about GigFolio.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {faqs.map((item, idx) => {
                  const key = item.id || String(idx);
                  const isOpen = effectiveOpenIds.has(key);
                  const panelId = `faq-panel-${key}`;
                  const triggerId = `faq-trigger-${key}`;
                  const indexLabel = String(idx + 1).padStart(2, '0');

                  return (
                    <div
                      key={key}
                      className={`rounded-none bg-white border transition-all duration-300 ${
                        isOpen
                          ? 'border-slate-300 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.12)]'
                          : 'border-slate-200/80 hover:border-slate-300/90 shadow-[0_1px_2px_rgba(15,23,42,0.02)]'
                      }`}
                    >
                      <h3 className="m-0 text-base font-normal leading-normal">
                        <button
                          id={triggerId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(key)}
                          className="w-full px-5 sm:px-6 py-5 sm:py-[22px] flex items-center gap-4 sm:gap-5 text-left cursor-pointer group"
                        >
                          <span
                            className={`text-xs font-semibold tabular-nums tracking-wider w-6 shrink-0 transition-colors duration-200 ${
                              isOpen
                                ? 'text-[#504CFF]'
                                : 'text-slate-400 group-hover:text-slate-600'
                            }`}
                          >
                            {indexLabel}
                          </span>

                          <span
                            className={`flex-1 text-[15px] sm:text-[16.5px] font-medium leading-snug tracking-[-0.01em] transition-colors duration-200 ${
                              isOpen
                                ? 'text-slate-900'
                                : 'text-slate-800 group-hover:text-slate-950'
                            }`}
                          >
                            {item.question}
                          </span>

                          <span
                            aria-hidden="true"
                            className={`w-9 h-9 border border-solid flex items-center justify-center shrink-0 transition-all duration-300 ${
                              isOpen
                                ? 'bg-[#504CFF] border-[#504CFF] text-white'
                                : 'bg-slate-50 border-slate-200 text-slate-600 group-hover:bg-slate-100 group-hover:text-slate-900'
                            }`}
                          >
                            <Plus
                              className={`w-4 h-4 transition-transform duration-300 ease-out ${
                                isOpen ? 'rotate-45' : 'rotate-0'
                              }`}
                            />
                          </span>
                        </button>
                      </h3>

                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-5 sm:px-6 pb-6 pt-0 sm:pl-[68px] pr-14 sm:pr-16">
                            <div className="pt-3 border-t border-slate-100">
                              <p className="text-[14px] sm:text-[14.5px] text-slate-600 leading-[1.7] max-w-[60ch]">
                                {item.answer}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
