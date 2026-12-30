'use client';

import React, { useState } from 'react';
import {
  Search,
  Plus,
  Star,
  Pencil,
  Trash2,
  Eye,
  Upload,
  Check,
  X,
  ArrowUpRight,
  FolderKanban,
  Layers,
} from 'lucide-react';
import type {
  Worker,
  Review,
  PlatformStats,
  CategoryItem,
  PlatformCatalog,
} from '@/types';
import {
  resolveAssetUrl,
  btnPrimaryCls,
  btnSecondaryCls,
  btnGhostSmCls,
  btnDangerSmCls,
  inputCls,
  labelCls,
  type AdminTab,
  type PlatformCatalogFormState,
} from './admin-types';

/* ─── OVERVIEW ──────────────────────────────────────────────────────────────── */

interface OverviewViewProps {
  stats: PlatformStats | null;
  workersList: Worker[];
  categoriesList: CategoryItem[];
  reviewsList: Review[];
  onNavigate: (tab: AdminTab) => void;
  onViewWorker: (w: Worker) => void;
  onEditWorker: (w: Worker) => void;
  onModerateReview: (id: string, action: 'approve' | 'flag' | 'delete') => void;
  moderatingId: string | null;
}

export function OverviewView({
  stats,
  workersList,
  categoriesList,
  reviewsList,
  onNavigate,
  onViewWorker,
  onEditWorker,
  onModerateReview,
  moderatingId,
}: OverviewViewProps) {
  const publishedCount =
    stats?.publishedFreelancers ??
    workersList.filter((w) => w.status !== 'draft').length;
  const draftCount = workersList.filter((w) => w.status === 'draft').length;
  const pendingReviews = reviewsList.filter((r) => !r.approved && !r.flagged);

  const categoryCounts = categoriesList
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      count: workersList.filter(
        (w) => w.trade.toLowerCase() === cat.name.toLowerCase(),
      ).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const maxCategoryCount = categoryCounts[0]?.count || 1;
  const recentWorkers = workersList.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* KPI Strip — single flat divided surface */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Freelancers</div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
            {stats?.totalFreelancers ?? workersList.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {publishedCount} published
            {draftCount > 0 ? ` · ${draftCount} draft` : ''}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Categories</div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
            {categoriesList.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {categoryCounts.length} active with talent
          </div>
        </div>

        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Reviews</div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
            {reviewsList.length}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {stats?.averageRating || '0.00'} avg
            {pendingReviews.length > 0 ? ` · ${pendingReviews.length} pending` : ''}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Profile clicks</div>
          <div className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums">
            {stats?.totalClicks ?? 0}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Outbound platform redirects
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Recent Freelancers */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Freelancers</h2>
            <button
              type="button"
              onClick={() => onNavigate('freelancers')}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentWorkers.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              No freelancers yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pl-5 pr-3 font-medium">Specialist</th>
                    <th className="py-2.5 px-3 font-medium">Discipline</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 px-3 font-medium text-right">Rating</th>
                    <th className="py-2.5 pl-3 pr-5 font-medium text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {recentWorkers.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 pl-5 pr-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={resolveAssetUrl(w.image)}
                            alt={w.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded-full object-cover shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-900 truncate max-w-[180px]">
                              {w.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {w.trade}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium ${
                            w.status === 'draft' ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {w.status === 'draft' ? 'Draft' : 'Published'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                        {w.rating?.toFixed(2) || '0.00'}
                      </td>
                      <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewWorker(w)}
                          className={btnGhostSmCls}
                          title="View profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditWorker(w)}
                          className={btnGhostSmCls}
                          title="Edit profile"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Review Queue + Top Disciplines */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Pending reviews
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span className="tabular-nums">{pendingReviews.length}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {pendingReviews.length === 0 ? (
              <div className="px-5 py-8 text-center text-[13px] text-slate-500">
                All reviews moderated.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingReviews.slice(0, 4).map((rev) => (
                  <div key={rev.id} className="px-5 py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-900 truncate">
                        {rev.author}
                        <span className="font-normal text-slate-400">
                          {' '}· {rev.workerName || 'Freelancer'}
                        </span>
                      </span>
                      <span className="tabular-nums text-slate-600 shrink-0">
                        {rev.rating}.0 / 5
                      </span>
                    </div>
                    <p className="text-[13px] text-slate-600 line-clamp-2">
                      {rev.comment}
                    </p>
                    <div className="flex items-center gap-1 pt-1">
                      <button
                        type="button"
                        disabled={moderatingId === rev.id}
                        onClick={() => onModerateReview(rev.id, 'approve')}
                        className="inline-flex items-center gap-1 h-7 px-2 rounded text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={moderatingId === rev.id}
                        onClick={() => onModerateReview(rev.id, 'flag')}
                        className="inline-flex items-center gap-1 h-7 px-2 rounded text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Talent by category
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <span>Manage</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {categoryCounts.length === 0 ? (
                <div className="text-[13px] text-slate-500 text-center py-4">
                  No assigned categories yet.
                </div>
              ) : (
                categoryCounts.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium truncate">
                        {item.name}
                      </span>
                      <span className="text-slate-500 tabular-nums shrink-0">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-sm bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-slate-900 rounded-sm"
                        style={{
                          width: `${Math.max(8, Math.round((item.count / maxCategoryCount) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── FREELANCERS ───────────────────────────────────────────────────────────── */

interface FreelancersViewProps {
  workersList: Worker[];
  search: string;
  setSearch: (val: string) => void;
  onAddWorker: () => void;
  onViewWorker: (w: Worker) => void;
  onEditWorker: (w: Worker) => void;
  onToggleStatus: (id: string) => void;
  onToggleFeatured: (id: string) => void;
  onDeleteWorker: (id: string, name: string) => void;
}

export function FreelancersView({
  workersList,
  search,
  setSearch,
  onAddWorker,
  onViewWorker,
  onEditWorker,
  onToggleStatus,
  onToggleFeatured,
  onDeleteWorker,
}: FreelancersViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const filtered = workersList.filter((w) => {
    if (statusFilter === 'published' && w.status === 'draft') return false;
    if (statusFilter === 'draft' && w.status !== 'draft') return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.trade.toLowerCase().includes(q) ||
      (w.craftTitle || '').toLowerCase().includes(q)
    );
  });

  const publishedCount = workersList.filter((w) => w.status !== 'draft').length;
  const draftCount = workersList.filter((w) => w.status === 'draft').length;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
          {(
            [
              { id: 'all', label: 'All', count: workersList.length },
              { id: 'published', label: 'Published', count: publishedCount },
              { id: 'draft', label: 'Draft', count: draftCount },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`h-7 px-2.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}{' '}
              <span className="tabular-nums text-slate-400 ml-0.5">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              className={`${inputCls} pl-8`}
              placeholder="Search freelancers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" onClick={onAddWorker} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <p className="text-sm font-medium text-slate-900">No freelancers found</p>
            <button
              type="button"
              onClick={onAddWorker}
              className={`${btnSecondaryCls} mt-4`}
            >
              <Plus className="w-4 h-4" />
              <span>Add freelancer</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Specialist</th>
                  <th className="py-3 px-3 font-medium">Discipline</th>
                  <th className="py-3 px-3 font-medium text-right">Rate</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-center">Featured</th>
                  <th className="py-3 px-3 font-medium text-right">Rating</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={resolveAssetUrl(w.image)}
                          alt={w.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-cover shrink-0 bg-slate-100"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate max-w-[220px]">
                            {w.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[220px]">
                            {w.craftTitle}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {w.trade}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                      {typeof w.hourlyRate === 'number' && w.hourlyRate > 0
                        ? `$${w.hourlyRate}/hr`
                        : '—'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(w.id)}
                        className={`text-xs font-medium hover:underline cursor-pointer ${
                          w.status === 'draft' ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                        title={w.status === 'draft' ? 'Click to publish' : 'Click to move to draft'}
                      >
                        {w.status === 'draft' ? 'Draft' : 'Published'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(w.id)}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded transition-colors cursor-pointer ${
                          w.featured
                            ? 'text-amber-500 hover:bg-amber-50'
                            : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'
                        }`}
                        title={w.featured ? 'Remove featured' : 'Mark featured'}
                        aria-label={w.featured ? 'Remove featured' : 'Mark featured'}
                      >
                        <Star className={`w-4 h-4 ${w.featured ? 'fill-amber-400' : ''}`} />
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                      {w.rating?.toFixed(2) || '5.00'}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onViewWorker(w)}
                          className={btnGhostSmCls}
                          title="View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditWorker(w)}
                          className={btnGhostSmCls}
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWorker(w.id, w.name)}
                          className={btnDangerSmCls}
                          title="Delete"
                          aria-label={`Delete ${w.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── CATEGORIES ────────────────────────────────────────────────────────────── */

interface CategoriesViewProps {
  categories: CategoryItem[];
  workersList: Worker[];
  search: string;
  setSearch: (val: string) => void;
  onCreateCategory: () => void;
  onEditCategory: (cat: CategoryItem) => void;
  onDeleteCategory: (cat: CategoryItem) => void;
}

export function CategoriesView({
  categories,
  workersList,
  search,
  setSearch,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
}: CategoriesViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500 tabular-nums">
          {categories.length} categories
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              className={`${inputCls} pl-8`}
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" onClick={onCreateCategory} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg py-16 px-4 text-center">
          <p className="text-sm font-medium text-slate-900">
            {search ? 'No matching categories' : 'No categories yet'}
          </p>
          <button
            type="button"
            onClick={onCreateCategory}
            className={`${btnSecondaryCls} mt-4`}
          >
            <Plus className="w-4 h-4" />
            <span>Add category</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const workerCount = workersList.filter(
              (w) => w.trade.toLowerCase() === cat.name.toLowerCase(),
            ).length;
            const hasImage = Boolean(cat.image && cat.image.trim());
            const imgSrc = hasImage
              ? cat.image!.startsWith('assets/')
                ? `/${cat.image}`
                : cat.image!
              : '';

            return (
              <div
                key={cat.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden flex items-center justify-center">
                  {hasImage ? (
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FolderKanban className="w-7 h-7 text-slate-300" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-slate-500 tabular-nums shrink-0">
                      {workerCount}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                  <div className="mt-auto pt-3 flex items-center justify-end gap-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onEditCategory(cat)}
                      className={btnGhostSmCls}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat)}
                      className={btnDangerSmCls}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── PLATFORMS ─────────────────────────────────────────────────────────────── */

interface PlatformsViewProps {
  platformCatalog: PlatformCatalog[];
  workersList: Worker[];
  editingPlatform: PlatformCatalog | null;
  form: PlatformCatalogFormState;
  setForm: React.Dispatch<React.SetStateAction<PlatformCatalogFormState>>;
  isSaving: boolean;
  isUploading: boolean;
  logoInputRef: React.RefObject<HTMLInputElement>;
  onUploadLogo: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onEdit: (platform: PlatformCatalog) => void;
  onDelete: (platform: PlatformCatalog) => void;
  onCancelEdit: () => void;
}

export function PlatformsView({
  platformCatalog,
  workersList,
  editingPlatform,
  form,
  setForm,
  isSaving,
  isUploading,
  logoInputRef,
  onUploadLogo,
  onSubmit,
  onEdit,
  onDelete,
  onCancelEdit,
}: PlatformsViewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form */}
      <form
        onSubmit={onSubmit}
        className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-4 lg:sticky lg:top-20"
      >
        <h2 className="text-sm font-semibold text-slate-900">
          {editingPlatform ? 'Edit platform' : 'Add platform'}
        </h2>

        <div>
          <label className={labelCls} htmlFor="catalog-platform-name">
            Name
          </label>
          <input
            id="catalog-platform-name"
            type="text"
            className={inputCls}
            maxLength={80}
            required
            value={form.name}
            onChange={(e) => setForm((cur) => ({ ...cur, name: e.target.value }))}
            placeholder="Fiverr, Upwork, GitHub"
          />
        </div>

        <div>
          <label className={labelCls}>Logo</label>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
              {form.logo ? (
                <img
                  src={form.logo}
                  alt="Platform logo preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1.5"
                />
              ) : (
                <Layers className="w-4 h-4 text-slate-300" />
              )}
            </div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              hidden
              onChange={onUploadLogo}
            />
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                className={btnSecondaryCls}
                disabled={isUploading}
                onClick={() => logoInputRef.current?.click()}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
              </button>
              {form.logo && (
                <button
                  type="button"
                  className={btnDangerSmCls}
                  onClick={() => setForm((cur) => ({ ...cur, logo: '' }))}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            className={`${btnPrimaryCls} flex-1`}
            disabled={isSaving || isUploading}
          >
            {isSaving
              ? 'Saving...'
              : editingPlatform
              ? 'Save changes'
              : 'Create platform'}
          </button>
          {editingPlatform && (
            <button type="button" className={btnSecondaryCls} onClick={onCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Catalog Table */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Catalog</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {platformCatalog.length} platforms
          </span>
        </div>

        {platformCatalog.length === 0 ? (
          <div className="py-16 px-4 text-center text-sm text-slate-500">
            No platforms created yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2.5 pl-5 pr-3 font-medium">Platform</th>
                <th className="py-2.5 px-3 font-medium text-right">Links</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {platformCatalog.map((platform) => {
                const linksCount = workersList.filter((w) =>
                  w.platforms?.some((link) => link.catalogPlatformId === platform.id),
                ).length;
                return (
                  <tr key={platform.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0 p-1">
                          <img
                            src={platform.logo}
                            alt={platform.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="font-medium text-slate-900">
                          {platform.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-600">
                      {linksCount}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onEdit(platform)}
                          className={btnGhostSmCls}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDelete(platform)}
                          className={btnDangerSmCls}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
