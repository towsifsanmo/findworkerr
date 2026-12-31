'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  Globe,
  ImageOff,
  Loader2,
  Maximize2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/Button';
import { PortfolioLightbox } from '@/components/freelancer/FreelancerModals';
import {
  apiGetWorkerById,
  apiGetWorkerReviews,
  apiGetDeviceReview,
  apiAddReview,
  apiTrackPlatformClick,
  apiUploadFile,
  apiSaveWorkerProfile,
} from '@/lib/api-client';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import { Worker, Review, PortfolioItem } from '@/types';

interface FreelancerPageProps {
  params: Promise<{ id: string }>;
}

function resolveAsset(url?: string | null, fallback = ''): string {
  if (!url) return fallback;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/')) {
    return url;
  }
  return `/${url}`;
}

function normalizeWebsite(url: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `https://${url}`;
}

function PortfolioCard({
  item,
  onOpen,
}: {
  item: PortfolioItem;
  onOpen: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = resolveAsset(item.image);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group text-left flex flex-col w-full bg-white rounded-xl border border-solid border-slate-200 overflow-hidden hover:border-slate-300 transition-colors cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-200/80">
        {src && !imgFailed ? (
          <img
            src={src}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
            <ImageOff className="w-6 h-6" />
            <span className="text-[11px]">No preview</span>
          </div>
        )}
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/95 border border-slate-200/80 text-slate-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate">{item.category || 'Project'}</span>
          {item.year && (
            <span className="tabular-nums shrink-0">{item.year}</span>
          )}
        </div>
        <h3 className="text-[15px] font-semibold text-slate-900 leading-snug group-hover:text-[#504CFF] transition-colors">
          {item.title}
        </h3>
        {item.description && (
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        )}
        {item.tags && item.tags.length > 0 && (
          <p className="text-[11px] text-slate-400 mt-auto pt-2 truncate">
            {item.tags.slice(0, 4).join(' · ')}
          </p>
        )}
      </div>
    </button>
  );
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= rounded
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-100 text-slate-300'
          }`}
        />
      ))}
    </span>
  );
}

export default function FreelancerProfilePage({ params }: FreelancerPageProps) {
  const resolvedParams = use(params);
  const workerId = resolvedParams.id;
  const { user } = useAuth();
  const { showToast } = useToast();
  const avatarFileRef = React.useRef<HTMLInputElement>(null);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [worker, setWorker] = useState<Worker | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [deviceId, setDeviceId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Review Form State
  const [ratingVal, setRatingVal] = useState<number>(5);
  const [authorName, setAuthorName] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  const canEditProfile =
    !!user &&
    (user.role === 'admin' ||
      (user.role === 'freelancer' &&
        (user.workerProfileId === worker?.id ||
          user.workerId === worker?.id ||
          user.id === worker?.id)));

  useEffect(() => {
    let token = '';
    if (typeof window !== 'undefined') {
      token = localStorage.getItem('fw_device_token') || '';
      if (!token) {
        token = `dev-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem('fw_device_token', token);
      }
      setDeviceId(token);
    }

    setIsLoading(true);
    setHasError(false);
    setAvatarFailed(false);

    apiGetWorkerById(workerId)
      .then(async (freshWorker) => {
        if (!freshWorker) {
          setWorker(null);
          setHasError(true);
          setErrorMessage(`Freelancer profile with ID '${workerId}' could not be located.`);
          return;
        }

        setWorker(freshWorker);

        try {
          const [revList, devRev] = await Promise.all([
            apiGetWorkerReviews(freshWorker.id),
            token
              ? apiGetDeviceReview(freshWorker.id, token)
              : Promise.resolve({ hasReviewed: false, review: null }),
          ]);
          setReviews(revList || []);
          if (devRev?.review) setExistingReview(devRev.review);
        } catch (e) {
          console.error('Error fetching reviews:', e);
        }
      })
      .catch((err) => {
        console.error('Error loading worker profile by ID:', err);
        setWorker(null);
        setHasError(true);
        setErrorMessage('Failed to load this freelancer profile.');
      })
      .finally(() => {
        setIsLoading(false);
      });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [workerId]);

  const handleUploadProfilePicture = async (file: File) => {
    if (!worker) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size exceeds 5MB limit.');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      let newUrl = '';
      const res = await apiUploadFile(file);
      if (res.success && res.url) {
        newUrl = res.url;
      } else {
        newUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      }

      if (newUrl) {
        setAvatarFailed(false);
        setWorker((prev) => (prev ? { ...prev, image: newUrl } : null));
        await apiSaveWorkerProfile(worker.id, { image: newUrl });
        showToast('Profile photo updated.');
      }
    } catch {
      showToast('Could not upload profile photo.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Profile link copied to clipboard.');
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      showToast('Could not copy link.');
    }
  };

  const handlePlatformClick = async (platformName: string) => {
    if (!worker) return;
    try {
      await apiTrackPlatformClick(worker.id, platformName, deviceId);
    } catch (e) {
      console.error('Track click error:', e);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    setReviewError('');

    if (!authorName.trim()) {
      setReviewError('Please enter your name.');
      return;
    }

    if (reviewComment.trim().length < 15) {
      setReviewError('Please write at least 15 characters.');
      return;
    }

    setIsSubmittingReview(true);
    const res = await apiAddReview(
      worker.id,
      {
        author: authorName.trim(),
        rating: ratingVal,
        comment: reviewComment.trim(),
        title: `${ratingVal}-Star Client Review`,
      },
      deviceId
    );
    setIsSubmittingReview(false);

    if (!res.success) {
      setReviewError(res.message || 'Could not submit review.');
      return;
    }

    showToast('Review submitted. Thank you.');
    setExistingReview(res.review || null);
    const updatedReviews = await apiGetWorkerReviews(worker.id);
    setReviews(updatedReviews);
    setAuthorName('');
    setReviewComment('');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FB]">
        <Header />
        <main className="admin-modern-shell flex-1">
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
              <div className="w-24 h-4 rounded bg-slate-200 animate-pulse" />
              <div className="w-20 h-7 rounded-lg bg-slate-200 animate-pulse" />
            </div>
          </div>

          <section className="bg-white border-b border-slate-200">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl bg-slate-200 animate-pulse shrink-0" />
                <div className="flex-1 space-y-4 w-full">
                  <div className="w-48 h-4 rounded bg-slate-200 animate-pulse" />
                  <div className="w-72 max-w-full h-10 rounded-lg bg-slate-200 animate-pulse" />
                  <div className="w-56 h-5 rounded bg-slate-200 animate-pulse" />
                  <div className="w-full max-w-2xl h-16 rounded-lg bg-slate-100 animate-pulse" />
                  <div className="flex gap-3 pt-1">
                    <div className="w-32 h-10 rounded-lg bg-slate-200 animate-pulse" />
                    <div className="w-28 h-10 rounded-lg bg-slate-100 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-200">
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="w-16 h-3 rounded bg-slate-200 animate-pulse" />
                    <div className="w-24 h-5 rounded bg-slate-200 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="aspect-[4/3] rounded-xl bg-slate-200 animate-pulse" />
                <div className="aspect-[4/3] rounded-xl bg-slate-200 animate-pulse" />
              </div>
              <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
              <div className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (hasError || !worker) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FB]">
        <Header />
        <main className="admin-modern-shell flex-1 flex items-center justify-center py-20 px-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center">
            <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400 mb-3">
              Profile unavailable
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-2">
              Freelancer not found
            </h1>
            <p className="text-sm text-slate-500 mb-7 leading-relaxed">
              {errorMessage || `No specialist profile matches "${workerId}".`}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <Button
                href="/freelancers"
                variant="primary"
                iconPosition="left"
                icon={<ArrowLeft className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                Browse directory
              </Button>
              <Button
                href="/"
                variant="outline"
                className="w-full sm:w-auto"
              >
                Return home
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const avatarSrc = resolveAsset(worker.image, '/assets/images/hero_craftsman.jpg');
  const platformsList = (worker.platforms || []).filter((p) => p.active !== false);
  const portfolioList = worker.portfolio || [];
  const experienceList = worker.experience || [];
  const skillsList = worker.skills || [];
  const certificationsList = worker.certifications || [];
  const servicesList = worker.services || [];

  const reviewCount = reviews.length || worker.reviewsCount || 0;
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length
      : worker.rating || 0;

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 4);
  const initials = worker.name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const metaParts = [
    worker.badge,
    worker.trade,
    worker.availability,
  ].filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]">
      <Header />

      <main className="admin-modern-shell flex-1 pb-20">
        {/* Sticky Sub-Navigation Bar */}
        <div className="sticky top-[72px] z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/freelancers"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Directory</span>
              </Link>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-xs text-slate-500 hidden sm:inline truncate">
                {worker.trade}
              </span>
              <span className="text-slate-300 hidden md:inline">/</span>
              <span className="text-xs font-medium text-slate-900 hidden md:inline truncate">
                {worker.name}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="xs"
                onClick={handleShare}
                iconPosition="left"
                icon={copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              >
                {copiedLink ? 'Copied' : 'Share'}
              </Button>
            </div>
          </div>
        </div>

        {/* Editorial Profile Hero Band */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="flex flex-col md:flex-row gap-7 sm:gap-9 items-start">
              {/* Portrait */}
              <div className="relative shrink-0 group w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                {avatarSrc && !avatarFailed ? (
                  <img
                    src={avatarSrc}
                    alt={worker.name}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-100 text-2xl font-semibold text-slate-500">
                    {initials || 'GF'}
                  </div>
                )}

                {canEditProfile && (
                  <>
                    <input
                      type="file"
                      ref={avatarFileRef}
                      accept="image/png, image/jpeg, image/webp, image/gif"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleUploadProfilePicture(e.target.files[0]);
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={isUploadingAvatar}
                      onClick={() => avatarFileRef.current?.click()}
                      className="absolute inset-0 bg-slate-950/55 text-white flex flex-col items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium cursor-pointer"
                    >
                      {isUploadingAvatar ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Camera className="w-5 h-5" />
                      )}
                      <span>{isUploadingAvatar ? 'Uploading' : 'Change photo'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Identity */}
              <div className="flex-1 min-w-0">
                {metaParts.length > 0 && (
                  <p className="text-xs font-medium text-slate-500 mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {metaParts.map((part, idx) => (
                      <React.Fragment key={`${part}-${idx}`}>
                        {idx > 0 && <span className="text-slate-300">·</span>}
                        <span className={idx === 0 && worker.badge ? 'text-[#504CFF]' : ''}>
                          {part}
                        </span>
                      </React.Fragment>
                    ))}
                  </p>
                )}

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 leading-[1.1] mb-2">
                  {worker.name}
                </h1>

                {worker.craftTitle && (
                  <p className="text-base sm:text-lg font-medium text-slate-700 leading-snug mb-4">
                    {worker.craftTitle}
                  </p>
                )}

                {(worker.about || worker.bio) && (
                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-2xl mb-6">
                    {worker.about || worker.bio}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  {platformsList.length > 0 && (
                    <Button
                      href="#platforms"
                      variant="primary"
                      icon={<ArrowUpRight className="w-4 h-4" />}
                    >
                      View platforms
                    </Button>
                  )}

                  <Button
                    variant={platformsList.length > 0 ? 'outline' : 'primary'}
                    onClick={handleShare}
                    iconPosition="left"
                    icon={
                      copiedLink ? (
                        <Check className={`w-4 h-4 ${platformsList.length > 0 ? 'text-emerald-600' : 'text-white'}`} />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )
                    }
                  >
                    {copiedLink ? 'Link copied' : 'Share profile'}
                  </Button>

                  {worker.website && (
                    <Button
                      href={normalizeWebsite(worker.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="ghost"
                      iconPosition="left"
                      icon={<Globe className="w-4 h-4" />}
                    >
                      Website
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Hairline Metrics Strip */}
          <div className="border-t border-slate-200">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <a
                href="#reviews"
                className="py-4 sm:pr-6 flex flex-col gap-0.5 hover:bg-slate-50/70 transition-colors"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Rating
                </span>
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-slate-900 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {averageRating > 0 ? averageRating.toFixed(2) : 'New'}
                  <span className="text-xs font-normal text-slate-500">
                    ({reviewCount})
                  </span>
                </span>
              </a>

              <div className="py-4 pl-4 sm:px-6 flex flex-col gap-0.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {worker.hourlyRate ? 'Hourly rate' : 'Platforms'}
                </span>
                <span className="text-[15px] font-semibold text-slate-900 tabular-nums">
                  {worker.hourlyRate
                    ? `$${worker.hourlyRate}/hr`
                    : `${platformsList.length} active`}
                </span>
              </div>

              <div className="py-4 sm:px-6 flex flex-col gap-0.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Experience
                </span>
                <span className="text-[15px] font-semibold text-slate-900 tabular-nums">
                  {worker.experienceYears || 5} years
                </span>
              </div>

              <div className="py-4 pl-4 sm:pl-6 flex flex-col gap-0.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  {worker.responseTime ? 'Response' : 'Location'}
                </span>
                <span className="text-[15px] font-semibold text-slate-900 truncate">
                  {worker.responseTime || worker.location || 'Remote'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Editorial Workspace */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT PRIMARY COLUMN */}
            <div className="lg:col-span-8 space-y-10 min-w-0">
              {/* 1. Selected Work / Portfolio */}
              <section id="portfolio">
                <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
                      Selected work
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Click any project to inspect details and full preview.
                    </p>
                  </div>
                  {portfolioList.length > 0 && (
                    <span className="text-xs text-slate-400 tabular-nums shrink-0">
                      {portfolioList.length} {portfolioList.length === 1 ? 'project' : 'projects'}
                    </span>
                  )}
                </div>

                {portfolioList.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {portfolioList.map((item, idx) => (
                      <PortfolioCard
                        key={item.id || `${item.title}-${idx}`}
                        item={item}
                        onOpen={() => setLightboxIndex(idx)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl py-12 px-6 text-center">
                    <p className="text-sm text-slate-500">
                      No portfolio projects have been published yet.
                    </p>
                  </div>
                )}
              </section>

              {/* 2. Where I Work (Verified Platforms) */}
              <section id="platforms">
                <div className="flex items-baseline justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
                      Where to hire
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      External marketplaces and active freelancer profiles.
                    </p>
                  </div>
                  {platformsList.length > 0 && (
                    <span className="text-xs text-slate-400 tabular-nums shrink-0">
                      {platformsList.length} linked
                    </span>
                  )}
                </div>

                {platformsList.length > 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                    {platformsList.map((p, idx) => {
                      const pName = p.catalogPlatform?.name || p.name;
                      const logoSrc = resolveAsset(p.catalogPlatform?.logo);
                      return (
                        <a
                          key={p.id || `${pName}-${idx}`}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handlePlatformClick(pName)}
                          className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50/80 transition-colors"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                              {logoSrc ? (
                                <img
                                  src={logoSrc}
                                  alt={`${pName} logo`}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-contain p-1.5"
                                />
                              ) : (
                                <span className="text-xs font-semibold text-slate-600">
                                  {pName.slice(0, 2).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-semibold text-slate-900 group-hover:text-[#504CFF] transition-colors">
                                  {pName}
                                </span>
                                {p.badge && (
                                  <span className="text-[11px] text-slate-400">
                                    · {p.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 truncate mt-0.5">
                                {p.actionText || `View profile on ${pName}`}
                              </p>
                            </div>
                          </div>

                          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#504CFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-2xl py-10 px-6 text-center">
                    <p className="text-sm text-slate-500">
                      No external platforms linked to this profile yet.
                    </p>
                  </div>
                )}
              </section>

              {/* 3. Services (when present) */}
              {servicesList.length > 0 && (
                <section id="services">
                  <div className="pb-4 mb-5 border-b border-slate-200">
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
                      Services
                    </h2>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                    {servicesList.map((svc, idx) => (
                      <div key={idx} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                            {svc.title}
                          </h3>
                          {svc.description && (
                            <p className="text-xs text-slate-600 leading-relaxed mt-1 max-w-xl">
                              {svc.description}
                            </p>
                          )}
                        </div>
                        {svc.price && (
                          <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                            {svc.price}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. Experience */}
              {experienceList.length > 0 && (
                <section id="experience">
                  <div className="pb-4 mb-5 border-b border-slate-200">
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
                      Experience
                    </h2>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
                    {experienceList.map((exp, idx) => (
                      <div
                        key={exp.id || `${exp.company}-${idx}`}
                        className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6"
                      >
                        <div className="sm:col-span-3">
                          <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {exp.period}
                          </span>
                        </div>
                        <div className="sm:col-span-9 space-y-1">
                          <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                            {exp.role}
                          </h3>
                          <p className="text-xs font-medium text-slate-500">
                            {exp.company}
                          </p>
                          {exp.description && (
                            <p className="text-xs text-slate-600 leading-relaxed pt-1">
                              {exp.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 5. Skills & Certifications */}
              {(skillsList.length > 0 || certificationsList.length > 0) && (
                <section id="skills">
                  <div className="pb-4 mb-5 border-b border-slate-200">
                    <h2 className="text-xl font-semibold tracking-tight text-slate-900 leading-snug">
                      Skills &amp; credentials
                    </h2>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
                    {skillsList.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {skillsList.map((skill, idx) => (
                          <div
                            key={`${skill}-${idx}`}
                            className="px-3 py-2 rounded-lg bg-[#F8F9FB] border border-slate-200/80 text-xs font-medium text-slate-800 truncate"
                            title={skill}
                          >
                            {skill}
                          </div>
                        ))}
                      </div>
                    )}

                    {certificationsList.length > 0 && (
                      <div className={skillsList.length > 0 ? 'pt-5 border-t border-slate-200' : ''}>
                        <h3 className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-3">
                          Certifications
                        </h3>
                        <ul className="space-y-2">
                          {certificationsList.map((cert, idx) => (
                            <li
                              key={`${cert}-${idx}`}
                              className="flex items-center gap-2 text-xs text-slate-700"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{cert}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT STICKY SIDEBAR */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-[136px]">
              {/* Profile Details & Direct Contact */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">
                  Profile details
                </h3>

                <dl className="divide-y divide-slate-100 text-xs mb-5">
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-900 text-right">
                      {worker.location || 'Remote'}
                    </dd>
                  </div>

                  {worker.availability && (
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Availability</dt>
                      <dd className="font-medium text-slate-900 text-right">
                        {worker.availability}
                      </dd>
                    </div>
                  )}

                  {worker.workPreference && (
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Work style</dt>
                      <dd className="font-medium text-slate-900 text-right">
                        {worker.workPreference}
                      </dd>
                    </div>
                  )}

                  {worker.responseTime && (
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Response time</dt>
                      <dd className="font-medium text-slate-900 text-right">
                        {worker.responseTime}
                      </dd>
                    </div>
                  )}

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Experience</dt>
                    <dd className="font-medium text-slate-900 tabular-nums text-right">
                      {worker.experienceYears || 5} years
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Languages</dt>
                    <dd className="font-medium text-slate-900 text-right">
                      {worker.language || 'English'}
                    </dd>
                  </div>

                  {worker.hourlyRate ? (
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-slate-500">Hourly rate</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums text-right">
                        ${worker.hourlyRate}/hr
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {worker.website && (
                  <div className="pt-4 pb-5 border-t border-slate-100 text-xs">
                    <a
                      href={normalizeWebsite(worker.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-slate-600 hover:text-[#504CFF] transition-colors truncate"
                    >
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {worker.website.replace(/^https?:\/\//, '')}
                      </span>
                    </a>
                  </div>
                )}

                {worker.guarantee && (
                  <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F8F9FB] border border-slate-200/80 text-xs text-slate-600 leading-relaxed mb-5">
                    <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span>{worker.guarantee}</span>
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  onClick={handleShare}
                  iconPosition="left"
                  icon={copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                >
                  {copiedLink ? 'Profile link copied' : 'Copy profile link'}
                </Button>
              </div>

              {/* Client Reviews */}
              <div id="reviews" className="bg-white border border-slate-200 rounded-2xl p-6 scroll-mt-32">
                <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Client reviews
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums leading-none">
                      {averageRating > 0 ? averageRating.toFixed(1) : '—'}
                    </div>
                    {averageRating > 0 && (
                      <div className="mt-1">
                        <StarRow rating={averageRating} />
                      </div>
                    )}
                  </div>
                </div>

                {visibleReviews.length > 0 ? (
                  <div className="divide-y divide-slate-100 mb-5">
                    {visibleReviews.map((rev) => (
                      <article key={rev.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <StarRow rating={rev.rating} />
                          <span className="text-[11px] text-slate-400 tabular-nums">
                            {rev.date}
                          </span>
                        </div>
                        {rev.title && (
                          <p className="text-xs font-semibold text-slate-900 mb-1">
                            {rev.title}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 leading-relaxed mb-1.5">
                          {rev.comment}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500">
                          {rev.author}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-3 mb-4 text-center">
                    No client reviews yet. Be the first to share feedback.
                  </p>
                )}

                {reviews.length > 4 && (
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onClick={() => setShowAllReviews((prev) => !prev)}
                    className="mb-5"
                  >
                    {showAllReviews ? 'Show fewer reviews' : `Show all ${reviews.length} reviews`}
                  </Button>
                )}

                {/* Leave a Review */}
                {!existingReview ? (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="pt-5 border-t border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900">
                        Leave a review
                      </span>
                      <span className="text-[11px] text-slate-400">
                        One per device
                      </span>
                    </div>

                    {reviewError && (
                      <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                        {reviewError}
                      </div>
                    )}

                    <div className="flex items-center gap-1" role="radiogroup" aria-label="Select rating">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRatingVal(val)}
                          aria-label={`${val} star${val > 1 ? 's' : ''}`}
                          className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              val <= ratingVal
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-100 text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#504CFF] focus:ring-2 focus:ring-[#504CFF]/10"
                    />

                    <textarea
                      required
                      rows={3}
                      placeholder="Share your experience working together (min 15 characters)."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#504CFF] focus:ring-2 focus:ring-[#504CFF]/10 resize-none"
                    />

                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      fullWidth
                      loading={isSubmittingReview}
                    >
                      {isSubmittingReview ? 'Submitting...' : 'Submit review'}
                    </Button>
                  </form>
                ) : (
                  <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>You have already submitted a review for this profile from this device.</span>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>

      <PortfolioLightbox
        items={portfolioList}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />

      <Footer />
    </div>
  );
}
