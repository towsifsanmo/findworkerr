'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Upload,
  Check,
  Copy,
  Trash2,
  ArrowUpRight,
  FolderKanban,
  FileText,
} from 'lucide-react';
import type {
  Worker,
  Review,
  CategoryItem,
  BlogArticle,
  VisitorItem,
} from '@/types';
import {
  resolveAssetUrl,
  formatDurationCompact,
  formatRelativeTime,
  isVisitorRecentlyActive,
  inputCls,
  textareaCls,
  selectCls,
  labelCls,
  btnPrimaryCls,
  btnSecondaryCls,
  btnDangerSmCls,
  type EditWorkerFormState,
  type CategoryFormState,
  type BlogFormState,
} from './admin-types';

function ModalFrame({
  title,
  subtitle,
  maxWidth = 'max-w-2xl',
  onClose,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  maxWidth?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-slate-900 truncate">
              {title}
            </h3>
            {subtitle && (
              <div className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 -mr-1.5 -mt-1 rounded-md text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0 flex-wrap">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── 1. CATEGORY MODAL ─────────────────────────────────────────────────────── */

export function CategoryModal({
  editingCategory,
  form,
  setForm,
  isSaving,
  isUploadingImage,
  imageInputRef,
  onUploadImage,
  onSubmit,
  onClose,
}: {
  editingCategory: CategoryItem | null;
  form: CategoryFormState;
  setForm: React.Dispatch<React.SetStateAction<CategoryFormState>>;
  isSaving: boolean;
  isUploadingImage: boolean;
  imageInputRef: React.RefObject<HTMLInputElement>;
  onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={editingCategory ? 'Edit category' : 'Add category'}
      maxWidth="max-w-lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button
            type="submit"
            form="admin-category-form"
            disabled={isSaving || isUploadingImage}
            className={btnPrimaryCls}
          >
            {isSaving
              ? 'Saving...'
              : editingCategory
              ? 'Save changes'
              : 'Create category'}
          </button>
        </>
      }
    >
      <form id="admin-category-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Name</label>
          <input
            type="text"
            className={inputCls}
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Web Development"
            required
          />
        </div>

        <div>
          <label className={labelCls}>Cover image</label>
          <div className="flex items-center gap-3">
            <div className="w-24 h-14 rounded-md border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
              {form.image ? (
                <img
                  src={form.image}
                  alt="Category preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <FolderKanban className="w-5 h-5 text-slate-300" />
              )}
            </div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={onUploadImage}
            />
            <button
              type="button"
              disabled={isUploadingImage}
              onClick={() => imageInputRef.current?.click()}
              className={btnSecondaryCls}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isUploadingImage
                  ? 'Uploading...'
                  : form.image
                  ? 'Change image'
                  : 'Upload image'}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label className={labelCls}>Icon (optional SVG or label)</label>
          <input
            type="text"
            className={inputCls}
            value={form.icon}
            onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
            placeholder="Optional icon string"
          />
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows={3}
            className={textareaCls}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Short description of this discipline"
          />
        </div>
      </form>
    </ModalFrame>
  );
}

/* ─── 2. VIEW WORKER MODAL ──────────────────────────────────────────────────── */

export function ViewWorkerModal({
  worker,
  isUploadingPhoto,
  viewImageInputRef,
  onUploadPhoto,
  onToggleStatus,
  onEdit,
  onClose,
}: {
  worker: Worker;
  isUploadingPhoto: boolean;
  viewImageInputRef: React.RefObject<HTMLInputElement>;
  onUploadPhoto: (file: File) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (w: Worker) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={worker.name}
      subtitle={`${worker.trade} · ${worker.status === 'draft' ? 'Draft' : 'Published'}${
        worker.featured ? ' · Featured' : ''
      }`}
      maxWidth="max-w-3xl"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={() => onToggleStatus(worker.id)}
            className={btnSecondaryCls}
          >
            {worker.status === 'draft' ? 'Publish' : 'Move to draft'}
          </button>
          <Link
            href={`/freelancer/${worker.id}`}
            target="_blank"
            className={btnSecondaryCls}
          >
            <span>Public profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button type="button" onClick={() => onEdit(worker)} className={btnPrimaryCls}>
            Edit profile
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Identity */}
        <div className="flex items-start gap-4 flex-wrap">
          <div className="relative shrink-0">
            <img
              src={resolveAssetUrl(worker.image)}
              alt={worker.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-slate-200 bg-slate-100"
            />
            <input
              ref={viewImageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadPhoto(file);
              }}
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="text-base font-semibold text-slate-900">
              {worker.name}
            </div>
            <div className="text-[13px] text-slate-600">{worker.craftTitle}</div>
            <div className="mt-1 text-xs text-slate-500">
              {worker.location} · {worker.availability || 'Available Today'}
            </div>
            <button
              type="button"
              disabled={isUploadingPhoto}
              onClick={() => viewImageInputRef.current?.click()}
              className="mt-2 text-xs font-medium text-slate-700 hover:text-slate-900 underline cursor-pointer"
            >
              {isUploadingPhoto ? 'Uploading...' : 'Change photo'}
            </button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 border border-slate-200 rounded-lg divide-x divide-slate-200">
          <div className="p-3.5">
            <div className="text-xs text-slate-500">Rating</div>
            <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {worker.rating?.toFixed(2) || '5.00'}
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-xs text-slate-500">Experience</div>
            <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {worker.experienceYears} yrs
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-xs text-slate-500">Reviews</div>
            <div className="mt-0.5 text-base font-semibold text-slate-900 tabular-nums">
              {worker.reviewsCount || 0}
            </div>
          </div>
        </div>

        {/* Bio / About */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <h4 className="text-xs font-medium text-slate-500">Bio</h4>
          <p className="text-[13px] text-slate-700 leading-relaxed">
            {worker.bio || 'No bio provided.'}
          </p>
          {worker.about && worker.about !== worker.bio && (
            <p className="text-[13px] text-slate-600 leading-relaxed pt-1">
              {worker.about}
            </p>
          )}
        </div>

        {/* Contact & Logistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[13px] border-t border-slate-100 pt-4">
          <div>
            <span className="text-slate-500">Email: </span>
            <span className="text-slate-900">{worker.email || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Phone: </span>
            <span className="text-slate-900 tabular-nums">{worker.phone || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Website: </span>
            {worker.website ? (
              <a
                href={worker.website}
                target="_blank"
                rel="noreferrer"
                className="text-slate-900 underline"
              >
                {worker.website}
              </a>
            ) : (
              <span className="text-slate-900">—</span>
            )}
          </div>
          <div>
            <span className="text-slate-500">Rate: </span>
            <span className="text-slate-900 tabular-nums">
              {worker.hourlyRate ? `$${worker.hourlyRate}/hr` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Work preference: </span>
            <span className="text-slate-900">
              {worker.workPreference || 'Remote First'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Response time: </span>
            <span className="text-slate-900">
              {worker.responseTime || 'Within 24 hours'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Language: </span>
            <span className="text-slate-900">{worker.language || 'English'}</span>
          </div>
        </div>

        {/* Skills */}
        {worker.skills && worker.skills.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-medium text-slate-500 mb-1.5">Skills</h4>
            <p className="text-[13px] text-slate-700">{worker.skills.join(' · ')}</p>
          </div>
        )}

        {/* Certifications */}
        {worker.certifications && worker.certifications.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-medium text-slate-500 mb-1.5">
              Certifications
            </h4>
            <p className="text-[13px] text-slate-700">
              {worker.certifications.join(' · ')}
            </p>
          </div>
        )}

        {/* Portfolio */}
        {worker.portfolio && worker.portfolio.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-medium text-slate-500 mb-3">
              Portfolio ({worker.portfolio.length})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {worker.portfolio.map((p, idx) => (
                <div key={p.id || idx} className="space-y-1">
                  <div className="aspect-[4/3] rounded-md overflow-hidden bg-slate-100 border border-slate-200">
                    <img
                      src={resolveAssetUrl(p.image)}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-xs font-medium text-slate-900 truncate">
                    {p.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {p.category}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalFrame>
  );
}

/* ─── 3. EDIT WORKER MODAL ──────────────────────────────────────────────────── */

export function EditWorkerModal({
  worker,
  form,
  setForm,
  categoriesList,
  isSaving,
  isUploadingPhoto,
  error,
  imageInputRef,
  onUploadPhoto,
  onSubmit,
  onClose,
}: {
  worker: Worker;
  form: EditWorkerFormState;
  setForm: React.Dispatch<React.SetStateAction<EditWorkerFormState>>;
  categoriesList: CategoryItem[];
  isSaving: boolean;
  isUploadingPhoto: boolean;
  error: string;
  imageInputRef: React.RefObject<HTMLInputElement>;
  onUploadPhoto: (file: File) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={`Edit ${worker.name}`}
      maxWidth="max-w-3xl"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button
            type="submit"
            form="admin-edit-worker-form"
            disabled={isSaving || isUploadingPhoto}
            className={btnPrimaryCls}
          >
            {isSaving ? 'Saving...' : 'Save profile'}
          </button>
        </>
      }
    >
      <form id="admin-edit-worker-form" onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className="px-3.5 py-2.5 rounded-md bg-rose-50 text-rose-700 text-[13px] font-medium">
            {error}
          </div>
        )}

        {/* Photo + Visibility */}
        <div className="flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img
              src={resolveAssetUrl(form.image)}
              alt={form.name || 'Specialist'}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-slate-200 bg-slate-100"
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadPhoto(file);
              }}
            />
            <button
              type="button"
              disabled={isUploadingPhoto}
              onClick={() => imageInputRef.current?.click()}
              className={btnSecondaryCls}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploadingPhoto ? 'Uploading...' : 'Change photo'}</span>
            </button>
          </div>
          <label className="inline-flex items-center gap-2 text-[13px] text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
            />
            <span>Featured</span>
          </label>
        </div>

        {/* Core Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full name</label>
            <input
              type="text"
              className={inputCls}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Discipline</label>
            <select
              className={selectCls}
              value={form.trade}
              onChange={(e) => setForm((p) => ({ ...p, trade: e.target.value }))}
            >
              {!categoriesList.some((c) => c.name === form.trade) && form.trade && (
                <option value={form.trade}>{form.trade}</option>
              )}
              {categoriesList.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Title / Headline</label>
            <input
              type="text"
              className={inputCls}
              value={form.craftTitle}
              onChange={(e) => setForm((p) => ({ ...p, craftTitle: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              className={selectCls}
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value === 'draft' ? 'draft' : 'published',
                }))
              }
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Badge</label>
            <input
              type="text"
              className={inputCls}
              value={form.badge}
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Hourly rate ($)</label>
            <input
              type="number"
              min={0}
              className={`${inputCls} tabular-nums`}
              value={form.hourlyRate}
              onChange={(e) =>
                setForm((p) => ({ ...p, hourlyRate: Number(e.target.value) }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Experience (years)</label>
            <input
              type="number"
              min={0}
              className={`${inputCls} tabular-nums`}
              value={form.experienceYears}
              onChange={(e) =>
                setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Location</label>
            <input
              type="text"
              className={inputCls}
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Availability</label>
            <input
              type="text"
              className={inputCls}
              value={form.availability}
              onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Work preference</label>
            <input
              type="text"
              className={inputCls}
              value={form.workPreference}
              onChange={(e) =>
                setForm((p) => ({ ...p, workPreference: e.target.value }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Response time</label>
            <input
              type="text"
              className={inputCls}
              value={form.responseTime}
              onChange={(e) => setForm((p) => ({ ...p, responseTime: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Language</label>
            <input
              type="text"
              className={inputCls}
              value={form.language}
              onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              type="email"
              className={inputCls}
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Phone</label>
            <input
              type="text"
              className={inputCls}
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Website</label>
            <input
              type="url"
              className={inputCls}
              value={form.website}
              onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
              placeholder="https://"
            />
          </div>
        </div>

        {/* Copy */}
        <div className="space-y-4 border-t border-slate-100 pt-4">
          <div>
            <label className={labelCls}>Bio</label>
            <textarea
              rows={2}
              className={textareaCls}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>About</label>
            <textarea
              rows={3}
              className={textareaCls}
              value={form.about}
              onChange={(e) => setForm((p) => ({ ...p, about: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Skills (comma separated)</label>
            <input
              type="text"
              className={inputCls}
              value={form.skillsStr}
              onChange={(e) => setForm((p) => ({ ...p, skillsStr: e.target.value }))}
            />
          </div>
          <div>
            <label className={labelCls}>Certifications (comma separated)</label>
            <input
              type="text"
              className={inputCls}
              value={form.certificationsStr}
              onChange={(e) =>
                setForm((p) => ({ ...p, certificationsStr: e.target.value }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Guarantee note</label>
            <input
              type="text"
              className={inputCls}
              value={form.guarantee}
              onChange={(e) => setForm((p) => ({ ...p, guarantee: e.target.value }))}
            />
          </div>
        </div>
      </form>
    </ModalFrame>
  );
}

/* ─── 4. REVIEW MODAL ───────────────────────────────────────────────────────── */

export function ReviewModal({
  review,
  moderatingId,
  onModerate,
  onClose,
}: {
  review: Review;
  moderatingId: string | null;
  onModerate: (id: string, action: 'approve' | 'flag' | 'delete') => void;
  onClose: () => void;
}) {
  const isBusy = moderatingId === review.id;
  const isAccepted = review.approved && !review.flagged;

  return (
    <ModalFrame
      title={`Review by ${review.author}`}
      subtitle={`For ${review.workerName || 'Freelancer'} · ${review.date}`}
      maxWidth="max-w-lg"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onModerate(review.id, 'delete')}
            className={`${btnDangerSmCls} mr-auto h-9 px-3`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
          <button
            type="button"
            disabled={isBusy || !!review.flagged}
            onClick={() => onModerate(review.id, 'flag')}
            className={btnSecondaryCls}
          >
            {review.flagged ? 'Declined' : 'Decline'}
          </button>
          <button
            type="button"
            disabled={isBusy || isAccepted}
            onClick={() => onModerate(review.id, 'approve')}
            className={btnPrimaryCls}
          >
            {isAccepted ? 'Accepted' : 'Approve'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-slate-900 tabular-nums">
            Rating: {review.rating}.0 / 5
          </span>
          <span
            className={`text-xs font-medium ${
              review.flagged
                ? 'text-rose-600'
                : review.approved
                ? 'text-emerald-700'
                : 'text-amber-700'
            }`}
          >
            {review.flagged ? 'Declined' : review.approved ? 'Accepted' : 'Pending'}
          </span>
        </div>
        {review.title && (
          <div className="text-sm font-medium text-slate-900">{review.title}</div>
        )}
        <p className="text-[13px] text-slate-700 leading-relaxed whitespace-pre-wrap">
          {review.comment}
        </p>
      </div>
    </ModalFrame>
  );
}

/* ─── 5. BLOG MODAL ─────────────────────────────────────────────────────────── */

export function BlogModal({
  editingBlog,
  form,
  setForm,
  workersList,
  isSubmitting,
  isUploadingCover,
  coverInputRef,
  onUploadCover,
  onSubmit,
  onClose,
}: {
  editingBlog: BlogArticle | null;
  form: BlogFormState;
  setForm: React.Dispatch<React.SetStateAction<BlogFormState>>;
  workersList: Worker[];
  isSubmitting: boolean;
  isUploadingCover: boolean;
  coverInputRef: React.RefObject<HTMLInputElement>;
  onUploadCover: (file: File) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={editingBlog ? 'Edit article' : 'Create article'}
      maxWidth="max-w-3xl"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button
            type="submit"
            form="admin-blog-form"
            disabled={isSubmitting || isUploadingCover}
            className={btnPrimaryCls}
          >
            {isSubmitting
              ? 'Saving...'
              : editingBlog
              ? 'Save changes'
              : 'Publish article'}
          </button>
        </>
      }
    >
      <form id="admin-blog-form" onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Title</label>
            <input
              type="text"
              className={inputCls}
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              type="text"
              className={inputCls}
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="DESIGN & CRAFT"
            />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              className={selectCls}
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value === 'draft' ? 'draft' : 'published',
                }))
              }
            >
              <option value="published">Live</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Author</label>
            <select
              className={selectCls}
              value={form.authorId}
              onChange={(e) => setForm((p) => ({ ...p, authorId: e.target.value }))}
            >
              <option value="">Editorial</option>
              {workersList.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Read time (minutes)</label>
            <input
              type="number"
              min={1}
              className={`${inputCls} tabular-nums`}
              value={form.readMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, readMinutes: Number(e.target.value) || 5 }))
              }
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Cover image</label>
          <div className="flex items-center gap-3">
            <div className="w-24 h-14 rounded-md border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
              {form.heroImage ? (
                <img
                  src={resolveAssetUrl(form.heroImage)}
                  alt="Cover preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <FileText className="w-5 h-5 text-slate-300" />
              )}
            </div>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadCover(file);
              }}
            />
            <button
              type="button"
              disabled={isUploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className={btnSecondaryCls}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploadingCover ? 'Uploading...' : 'Upload cover'}</span>
            </button>
          </div>
        </div>

        <div>
          <label className={labelCls}>Summary / Standfirst</label>
          <textarea
            rows={2}
            className={textareaCls}
            value={form.standfirst}
            onChange={(e) => setForm((p) => ({ ...p, standfirst: e.target.value }))}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Tags (comma separated)</label>
            <input
              type="text"
              className={inputCls}
              value={form.tagsStr}
              onChange={(e) => setForm((p) => ({ ...p, tagsStr: e.target.value }))}
              placeholder="Design, Portfolio, Career"
            />
          </div>
          <div>
            <label className={labelCls}>Image caption</label>
            <input
              type="text"
              className={inputCls}
              value={form.caption}
              onChange={(e) => setForm((p) => ({ ...p, caption: e.target.value }))}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Content (HTML)</label>
          <textarea
            rows={8}
            className={`${textareaCls} font-mono text-xs`}
            value={form.proseHtml}
            onChange={(e) => setForm((p) => ({ ...p, proseHtml: e.target.value }))}
            placeholder="<p>Write article content...</p>"
            required
          />
        </div>
      </form>
    </ModalFrame>
  );
}

/* ─── 6. VISITOR DETAILS MODAL ──────────────────────────────────────────────── */

export function VisitorModal({
  visitor,
  isLoading,
  copiedUserAgent,
  deletingId,
  onCopyUserAgent,
  onDelete,
  onClose,
}: {
  visitor: VisitorItem;
  isLoading: boolean;
  copiedUserAgent: boolean;
  deletingId: string | null;
  onCopyUserAgent: (ua?: string | null) => void;
  onDelete: (id: string, visitorId: string) => void;
  onClose: () => void;
}) {
  const active = isVisitorRecentlyActive(visitor.lastActiveAt);

  return (
    <ModalFrame
      title={visitor.userName || visitor.visitorId}
      subtitle={`${active ? 'Active now' : `Last active ${formatRelativeTime(visitor.lastActiveAt)}`} · ${visitor.totalVisits} visits · ${formatDurationCompact(visitor.totalDuration)}`}
      maxWidth="max-w-3xl"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={deletingId === visitor.id}
            onClick={() => onDelete(visitor.id, visitor.visitorId)}
            className={`${btnDangerSmCls} mr-auto h-9 px-3`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete record</span>
          </button>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Close
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]">
          <div>
            <span className="text-slate-500">Visitor ID: </span>
            <span className="font-mono text-xs text-slate-900">{visitor.visitorId}</span>
          </div>
          <div>
            <span className="text-slate-500">IP address: </span>
            <span className="font-mono text-xs text-slate-900 tabular-nums">
              {visitor.ipAddress || '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Email: </span>
            <span className="text-slate-900">{visitor.userEmail || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Browser: </span>
            <span className="text-slate-900">
              {visitor.browser || '—'}
              {visitor.browserVersion ? ` ${visitor.browserVersion}` : ''}
            </span>
          </div>
          <div>
            <span className="text-slate-500">OS: </span>
            <span className="text-slate-900">
              {visitor.os || '—'}
              {visitor.osVersion ? ` ${visitor.osVersion}` : ''}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Device: </span>
            <span className="text-slate-900">
              {visitor.deviceType || '—'}
              {visitor.deviceModel ? ` · ${visitor.deviceModel}` : ''}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Screen: </span>
            <span className="text-slate-900 tabular-nums">
              {visitor.screenResolution || '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Viewport: </span>
            <span className="text-slate-900 tabular-nums">
              {visitor.viewport || '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Timezone: </span>
            <span className="text-slate-900">{visitor.timezone || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Language: </span>
            <span className="text-slate-900">{visitor.language || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500">Landing: </span>
            <span className="font-mono text-xs text-slate-900">
              {visitor.initialLanding || '/'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Referrer: </span>
            <span className="text-slate-900 break-all">
              {visitor.referrer || 'Direct'}
            </span>
          </div>
        </div>

        {/* User Agent */}
        {visitor.userAgent && (
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-500">User agent</span>
              <button
                type="button"
                onClick={() => onCopyUserAgent(visitor.userAgent)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {copiedUserAgent ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-600 break-all">
              {visitor.userAgent}
            </div>
          </div>
        )}

        {/* Page views */}
        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Page views ({visitor.pageViews?.length ?? visitor._count?.pageViews ?? 0})
          </div>
          {isLoading ? (
            <div className="py-6 text-center text-xs text-slate-400">Loading...</div>
          ) : !visitor.pageViews || visitor.pageViews.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No recorded page views.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="py-2 px-3 font-medium">Path</th>
                    <th className="py-2 px-3 font-medium text-right">Duration</th>
                    <th className="py-2 px-3 font-medium text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visitor.pageViews.map((pv) => (
                    <tr key={pv.id}>
                      <td className="py-2 px-3 font-mono text-slate-800 truncate max-w-[300px]">
                        {pv.path}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums text-slate-600 whitespace-nowrap">
                        {formatDurationCompact(pv.duration)}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums text-slate-500 whitespace-nowrap">
                        {formatRelativeTime(pv.startedAt || pv.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}
