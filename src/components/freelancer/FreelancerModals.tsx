'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ImageOff,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PortfolioItem } from '@/types';

function resolveAsset(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/')) {
    return url;
  }
  return `/${url}`;
}

interface PortfolioLightboxProps {
  items: PortfolioItem[];
  activeIndex: number | null;
  onChangeIndex: (idx: number) => void;
  onClose: () => void;
}

export function PortfolioLightbox({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: PortfolioLightboxProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;
  const canNavigate = items.length > 1;

  useEffect(() => {
    setImgFailed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (canNavigate && e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (canNavigate && e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, canNavigate, items.length, onChangeIndex, onClose]);

  if (!isOpen || !current || activeIndex === null) return null;

  const src = resolveAsset(current.image);

  return (
    <div
      className="admin-modern-shell fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <span className="font-medium text-slate-900 truncate">{current.title}</span>
            {(current.category || current.year) && (
              <>
                <span className="text-slate-300">·</span>
                <span className="shrink-0">
                  {[current.category, current.year].filter(Boolean).join(' · ')}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canNavigate && (
              <span className="text-xs text-slate-400 tabular-nums mr-1">
                {activeIndex + 1} / {items.length}
              </span>
            )}
            <Button
              variant="outline"
              size="icon-sm"
              onClick={onClose}
              aria-label="Close project preview"
              icon={<X className="w-4 h-4" />}
            />
          </div>
        </div>

        <div className="overflow-y-auto">
          <div className="relative bg-slate-100 aspect-[16/10] w-full flex items-center justify-center overflow-hidden">
            {src && !imgFailed ? (
              <img
                src={src}
                alt={current.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain bg-slate-950/5"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                <ImageOff className="w-8 h-8" />
                <span className="text-xs">Preview image unavailable</span>
              </div>
            )}

            {canNavigate && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                  aria-label="Previous project"
                  className="absolute left-3 top-1/2 -translate-y-1/2 shadow-sm"
                  icon={<ChevronLeft className="w-4 h-4" />}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                  aria-label="Next project"
                  className="absolute right-3 top-1/2 -translate-y-1/2 shadow-sm"
                  icon={<ChevronRight className="w-4 h-4" />}
                />
              </>
            )}
          </div>

          <div className="p-6 space-y-3">
            <h3 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
              {current.title}
            </h3>
            {current.description && (
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                {current.description}
              </p>
            )}
            {current.tags && current.tags.length > 0 && (
              <p className="text-xs text-slate-500 pt-1">
                {current.tags.join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
