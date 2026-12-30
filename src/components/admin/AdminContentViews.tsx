'use client';

import React from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Check,
  X,
  RefreshCw,
  ArrowUpRight,
  Laptop,
  Smartphone,
  Tablet,
  Upload,
  Shield,
} from 'lucide-react';
import type {
  Review,
  BlogArticle,
  FaqItem,
  VisitorItem,
  VisitorStats,
} from '@/types';
import {
  resolveAssetUrl,
  formatDurationCompact,
  formatRelativeTime,
  isVisitorRecentlyActive,
  btnPrimaryCls,
  btnSecondaryCls,
  btnGhostSmCls,
  btnDangerSmCls,
  inputCls,
  textareaCls,
  labelCls,
} from './admin-types';

/* ─── REVIEWS ───────────────────────────────────────────────────────────────── */

interface ReviewsViewProps {
  reviews: Review[];
  totalCount: number;
  pendingCount: number;
  acceptedCount: number;
  declinedCount: number;
  statusFilter: 'all' | 'pending' | 'accepted' | 'declined';
  setStatusFilter: (val: 'all' | 'pending' | 'accepted' | 'declined') => void;
  search: string;
  setSearch: (val: string) => void;
  moderatingId: string | null;
  onSelectReview: (rev: Review) => void;
  onModerate: (id: string, action: 'approve' | 'flag' | 'unflag' | 'delete') => void;
}

export function ReviewsView({
  reviews,
  totalCount,
  pendingCount,
  acceptedCount,
  declinedCount,
  statusFilter,
  setStatusFilter,
  search,
  setSearch,
  moderatingId,
  onSelectReview,
  onModerate,
}: ReviewsViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: 'All', count: totalCount },
              { id: 'pending', label: 'Pending', count: pendingCount },
              { id: 'accepted', label: 'Accepted', count: acceptedCount },
              { id: 'declined', label: 'Declined', count: declinedCount },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`h-7 px-2.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}{' '}
              <span className="tabular-nums text-slate-400 ml-0.5">{item.count}</span>
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            className={`${inputCls} pl-8`}
            placeholder="Search reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {reviews.length === 0 ? (
          <div className="py-16 px-4 text-center text-sm text-slate-500">
            No reviews found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Reviewer</th>
                  <th className="py-3 px-3 font-medium">Freelancer</th>
                  <th className="py-3 px-3 font-medium">Comment</th>
                  <th className="py-3 px-3 font-medium text-right">Rating</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium">Date</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {reviews.map((rev) => {
                  const statusLabel = rev.flagged
                    ? 'Declined'
                    : rev.approved
                    ? 'Accepted'
                    : 'Pending';
                  const statusColor = rev.flagged
                    ? 'text-rose-600'
                    : rev.approved
                    ? 'text-emerald-700'
                    : 'text-amber-700';

                  return (
                    <tr key={rev.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pl-5 pr-3 font-medium text-slate-900 whitespace-nowrap">
                        {rev.author}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {rev.workerName || '—'}
                      </td>
                      <td className="py-3 px-3 max-w-[300px]">
                        <button
                          type="button"
                          onClick={() => onSelectReview(rev)}
                          className="text-left text-slate-600 hover:text-slate-900 truncate block w-full cursor-pointer"
                          title={rev.comment}
                        >
                          {rev.comment}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                        {rev.rating}.0
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`text-xs font-medium ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {rev.date}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-0.5">
                          {(!rev.approved || rev.flagged) && (
                            <button
                              type="button"
                              disabled={moderatingId === rev.id}
                              onClick={() => onModerate(rev.id, 'approve')}
                              className="inline-flex items-center gap-1 h-7 px-2 rounded text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-50"
                              title="Approve"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {!rev.flagged && (
                            <button
                              type="button"
                              disabled={moderatingId === rev.id}
                              onClick={() => onModerate(rev.id, 'flag')}
                              className="inline-flex items-center gap-1 h-7 px-2 rounded text-xs font-medium text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer disabled:opacity-50"
                              title="Decline"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onSelectReview(rev)}
                            className={btnGhostSmCls}
                            title="View"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={moderatingId === rev.id}
                            onClick={() => onModerate(rev.id, 'delete')}
                            className={btnDangerSmCls}
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── BLOGS ─────────────────────────────────────────────────────────────────── */

interface BlogsViewProps {
  articles: BlogArticle[];
  search: string;
  setSearch: (val: string) => void;
  onCreate: () => void;
  onEdit: (art: BlogArticle) => void;
  onToggleStatus: (id: string, status?: string) => void;
  onDelete: (id: string, title: string) => void;
}

export function BlogsView({
  articles,
  search,
  setSearch,
  onCreate,
  onEdit,
  onToggleStatus,
  onDelete,
}: BlogsViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500 tabular-nums">
          {articles.length} articles
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              className={`${inputCls} pl-8`}
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" onClick={onCreate} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" />
            <span>Create</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {articles.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <p className="text-sm font-medium text-slate-900">
              {search ? 'No matching articles' : 'No articles yet'}
            </p>
            <button type="button" onClick={onCreate} className={`${btnSecondaryCls} mt-4`}>
              <Plus className="w-4 h-4" />
              <span>Create article</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Article</th>
                  <th className="py-3 px-3 font-medium">Category</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium">Author</th>
                  <th className="py-3 px-3 font-medium">Published</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {articles.map((art) => {
                  const isDraft = art.status === 'draft';
                  return (
                    <tr key={art.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={resolveAssetUrl(art.heroImage)}
                            alt={art.title}
                            referrerPolicy="no-referrer"
                            className="w-12 h-8 rounded object-cover shrink-0 bg-slate-100 border border-slate-200"
                          />
                          <div className="min-w-0 max-w-[300px]">
                            <div className="font-medium text-slate-900 truncate">
                              {art.title}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {art.standfirst}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {art.category}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(art.id, art.status)}
                          className={`text-xs font-medium hover:underline cursor-pointer ${
                            isDraft ? 'text-amber-700' : 'text-emerald-700'
                          }`}
                        >
                          {isDraft ? 'Draft' : 'Live'}
                        </button>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveAssetUrl(art.author?.avatar)}
                            alt={art.author?.name || 'Author'}
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 rounded-full object-cover shrink-0 bg-slate-100"
                          />
                          <span className="text-slate-700">
                            {art.author?.name || 'Editorial'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {art.date} · {art.readTime || `${art.readMinutes || 5} min`}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onEdit(art)}
                            className={btnGhostSmCls}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <Link
                            href={`/blog/${art.id}`}
                            target="_blank"
                            className={btnGhostSmCls}
                            title="Open article"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onDelete(art.id, art.title)}
                            className={btnDangerSmCls}
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── FAQS ──────────────────────────────────────────────────────────────────── */

interface FaqsViewProps {
  faqsList: FaqItem[];
  editingFaq: FaqItem | null;
  faqQuestion: string;
  setFaqQuestion: (v: string) => void;
  faqAnswer: string;
  setFaqAnswer: (v: string) => void;
  faqSortOrder: string;
  setFaqSortOrder: (v: string) => void;
  isSavingFaq: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
  onEdit: (faq: FaqItem) => void;
  onToggleActive: (faq: FaqItem) => void;
  onDelete: (faq: FaqItem) => void;
}

export function FaqsView({
  faqsList,
  editingFaq,
  faqQuestion,
  setFaqQuestion,
  faqAnswer,
  setFaqAnswer,
  faqSortOrder,
  setFaqSortOrder,
  isSavingFaq,
  onSubmit,
  onCancelEdit,
  onEdit,
  onToggleActive,
  onDelete,
}: FaqsViewProps) {
  const liveCount = faqsList.filter((f) => f.active).length;
  const hiddenCount = faqsList.length - liveCount;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-3 divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Total</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {faqsList.length}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Live</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {liveCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Hidden</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {hiddenCount}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={onSubmit}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-4 lg:sticky lg:top-20"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              {editingFaq ? 'Edit FAQ' : 'Add FAQ'}
            </h2>
            {editingFaq && (
              <span className="text-xs text-slate-400 tabular-nums">
                #{editingFaq.sortOrder}
              </span>
            )}
          </div>

          <div>
            <label className={labelCls}>Question</label>
            <input
              type="text"
              className={inputCls}
              placeholder="How does GigFolio work?"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Answer</label>
            <textarea
              rows={4}
              className={textareaCls}
              placeholder="Write a clear answer..."
              value={faqAnswer}
              onChange={(e) => setFaqAnswer(e.target.value)}
              required
            />
          </div>

          <div>
            <label className={labelCls}>Order</label>
            <input
              type="number"
              min={0}
              className={`${inputCls} w-24 tabular-nums`}
              value={faqSortOrder}
              onChange={(e) => setFaqSortOrder(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={isSavingFaq}
              className={`${btnPrimaryCls} flex-1`}
            >
              {isSavingFaq ? 'Saving...' : editingFaq ? 'Save changes' : 'Add FAQ'}
            </button>
            {editingFaq && (
              <button type="button" onClick={onCancelEdit} className={btnSecondaryCls}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {faqsList.length === 0 ? (
            <div className="py-16 px-4 text-center text-sm text-slate-500">
              No FAQs added yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {faqsList.map((faq, idx) => (
                <div
                  key={faq.id}
                  className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                    editingFaq?.id === faq.id ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <span className="text-xs font-medium text-slate-400 tabular-nums pt-0.5 w-6 shrink-0">
                      {String(faq.sortOrder || idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-medium text-slate-900">
                          {faq.question}
                        </h3>
                        <span
                          className={`text-xs font-medium ${
                            faq.active ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {faq.active ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-slate-600 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEdit(faq)}
                      className={btnGhostSmCls}
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleActive(faq)}
                      className={btnGhostSmCls}
                      title={faq.active ? 'Hide' : 'Show'}
                    >
                      {faq.active ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(faq)}
                      className={btnDangerSmCls}
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── VISITORS ──────────────────────────────────────────────────────────────── */

interface VisitorsViewProps {
  visitorStats: VisitorStats | null;
  visitors: VisitorItem[];
  isLoading: boolean;
  search: string;
  setSearch: (v: string) => void;
  deviceFilter: 'all' | 'Desktop' | 'Mobile' | 'Tablet';
  setDeviceFilter: (v: 'all' | 'Desktop' | 'Mobile' | 'Tablet') => void;
  deletingId: string | null;
  onRefresh: () => void;
  onInspect: (vis: VisitorItem) => void;
  onDelete: (id: string, visitorId: string) => void;
}

export function VisitorsView({
  visitorStats,
  visitors,
  isLoading,
  search,
  setSearch,
  deviceFilter,
  setDeviceFilter,
  deletingId,
  onRefresh,
  onInspect,
  onDelete,
}: VisitorsViewProps) {
  const DeviceIcon = ({ type }: { type?: string | null }) => {
    const t = (type || '').toLowerCase();
    if (t === 'mobile') return <Smartphone className="w-3.5 h-3.5 text-slate-400" />;
    if (t === 'tablet') return <Tablet className="w-3.5 h-3.5 text-slate-400" />;
    return <Laptop className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <div className="space-y-5">
      {/* KPI strip */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Total visitors</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {visitorStats?.totalVisitors ?? visitors.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Active now</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {visitorStats?.activeVisitors ?? 0}
          </div>
        </div>
        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Page views</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {visitorStats?.totalPageViews ?? 0}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Avg duration</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {formatDurationCompact(visitorStats?.avgDuration ?? 0)}
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
          {(['all', 'Desktop', 'Mobile', 'Tablet'] as const).map((dev) => (
            <button
              key={dev}
              type="button"
              onClick={() => setDeviceFilter(dev)}
              className={`h-7 px-2.5 rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                deviceFilter === dev
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {dev === 'all' ? 'All' : dev}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              className={`${inputCls} pl-8`}
              placeholder="Search visitor, IP, browser..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className={btnSecondaryCls}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {isLoading && visitors.length === 0 ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-5 py-4 flex items-center gap-4 animate-pulse">
                <div className="h-3.5 w-36 bg-slate-100 rounded" />
                <div className="h-3.5 w-28 bg-slate-100 rounded" />
                <div className="h-3.5 w-16 bg-slate-100 rounded ml-auto" />
              </div>
            ))}
          </div>
        ) : visitors.length === 0 ? (
          <div className="py-16 px-4 text-center text-sm text-slate-500">
            No visitor records yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Visitor</th>
                  <th className="py-3 px-3 font-medium">Device</th>
                  <th className="py-3 px-3 font-medium">Landing</th>
                  <th className="py-3 px-3 font-medium text-right">Visits</th>
                  <th className="py-3 px-3 font-medium text-right">Duration</th>
                  <th className="py-3 px-3 font-medium">Last active</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {visitors.map((vis) => {
                  const active = isVisitorRecentlyActive(vis.lastActiveAt);
                  return (
                    <tr key={vis.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pl-5 pr-3">
                        <div className="font-medium text-slate-900 truncate max-w-[200px]">
                          {vis.userName || vis.visitorId.slice(0, 12)}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums truncate max-w-[200px]">
                          {vis.userEmail || vis.ipAddress || 'Anonymous'}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <DeviceIcon type={vis.deviceType} />
                          <span>{vis.browser || vis.deviceType || 'Unknown'}</span>
                          {vis.os && (
                            <span className="text-slate-400 text-xs">· {vis.os}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 font-mono truncate max-w-[180px]">
                        {vis.initialLanding || '/'}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                        {vis.totalVisits}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                        {formatDurationCompact(vis.totalDuration)}
                      </td>
                      <td className="py-3 px-3 text-xs whitespace-nowrap">
                        <span
                          className={
                            active ? 'text-emerald-700 font-medium' : 'text-slate-500'
                          }
                        >
                          {active ? 'Active' : formatRelativeTime(vis.lastActiveAt)}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onInspect(vis)}
                            className={btnGhostSmCls}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === vis.id}
                            onClick={() => onDelete(vis.id, vis.visitorId)}
                            className={btnDangerSmCls}
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── SETTINGS ──────────────────────────────────────────────────────────────── */

interface SettingsViewProps {
  adminName: string;
  setAdminName: (v: string) => void;
  adminEmail: string;
  setAdminEmail: (v: string) => void;
  adminAvatar: string;
  setAdminAvatar: (v: string) => void;
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  isUploadingPhoto: boolean;
  isSaving: boolean;
  photoInputRef: React.RefObject<HTMLInputElement>;
  feedback: { type: 'success' | 'error'; msg: string } | null;
  onUploadPhoto: (file: File) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SettingsView({
  adminName,
  setAdminName,
  adminEmail,
  setAdminEmail,
  adminAvatar,
  setAdminAvatar,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  isUploadingPhoto,
  isSaving,
  photoInputRef,
  feedback,
  onUploadPhoto,
  onSubmit,
}: SettingsViewProps) {
  return (
    <div className="max-w-2xl">
      <form
        onSubmit={onSubmit}
        className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200"
      >
        {feedback && (
          <div
            className={`px-6 py-3 text-[13px] font-medium ${
              feedback.type === 'error'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Avatar */}
        <div className="p-6 flex items-center gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
            {adminAvatar ? (
              <img
                src={adminAvatar}
                alt={adminName || 'Admin'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <Shield className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadPhoto(file);
              }}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={btnSecondaryCls}
                disabled={isUploadingPhoto}
                onClick={() => photoInputRef.current?.click()}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingPhoto ? 'Uploading...' : 'Upload photo'}</span>
              </button>
              {adminAvatar && (
                <button
                  type="button"
                  className={btnDangerSmCls}
                  onClick={() => setAdminAvatar('')}
                >
                  Remove
                </button>
              )}
            </div>
            <div className="text-xs text-slate-400">PNG, JPG, WebP · max 5MB</div>
          </div>
        </div>

        {/* Account */}
        <div className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Full name</label>
              <input
                type="text"
                className={inputCls}
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input
                type="email"
                className={inputCls}
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Password</h2>
          <div>
            <label className={labelCls}>Current password</label>
            <input
              type="password"
              className={inputCls}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Required to set a new password"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>New password</label>
              <input
                type="password"
                className={inputCls}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
              />
            </div>
            <div>
              <label className={labelCls}>Confirm password</label>
              <input
                type="password"
                className={inputCls}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
              />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving || isUploadingPhoto}
            className={btnPrimaryCls}
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
