'use client';

import React from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Copy,
  Check,
  ArrowUpRight,
  Upload,
  X,
  Briefcase,
  Layers,
} from 'lucide-react';
import type { Worker, PlatformCatalog, Review } from '@/types';
import {
  resolveAssetUrl,
  inputCls,
  textareaCls,
  selectCls,
  labelCls,
  btnPrimaryCls,
  btnSecondaryCls,
  btnGhostSmCls,
  btnDangerSmCls,
} from '@/components/admin/admin-types';
import type { DashboardTab } from './DashboardShell';

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Next.js',
  'Node.js',
  'Figma',
  'UI/UX Design',
  'Design Systems',
  'Brand Identity',
  'SEO Strategy',
  'Video Editing',
  'Motion Graphics',
  'Python',
  'Tailwind CSS',
  'API Architecture',
  'GraphQL',
];

/* ─── OVERVIEW ──────────────────────────────────────────────────────────────── */

export function StudioOverviewView({
  worker,
  clicksCount,
  reviewsList,
  copiedLink,
  onCopyLink,
  onTogglePublication,
  onNavigate,
  onAddProject,
  onAddPlatform,
}: {
  worker: Worker;
  clicksCount: number;
  reviewsList: Review[];
  copiedLink: boolean;
  onCopyLink: () => void;
  onTogglePublication: () => void;
  onNavigate: (tab: DashboardTab) => void;
  onAddProject: () => void;
  onAddPlatform: () => void;
}) {
  const isPublished = worker.status !== 'draft';
  const portfolioCount = worker.portfolio?.length ?? 0;
  const platformsCount = worker.platforms?.length ?? 0;
  const publicHref = `/freelancer/${encodeURIComponent(worker.id)}`;

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Profile clicks</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {clicksCount}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Reviews</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {reviewsList.length || worker.reviewsCount || 0}
          </div>
        </div>
        <div className="p-5 border-r border-slate-200 lg:border-r-0">
          <div className="text-xs font-medium text-slate-500">Portfolio</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {portfolioCount}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Rating</div>
          <div className="mt-2 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {(worker.rating ?? 5).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile card + quick actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={resolveAssetUrl(worker.image)}
                  alt={worker.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-base font-semibold text-slate-900 truncate">
                    {worker.name}
                  </div>
                  <div className="text-[13px] text-slate-500 truncate">
                    {worker.craftTitle || worker.trade}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {worker.trade}
                    {worker.location ? ` · ${worker.location}` : ''}
                    {' · '}
                    <span
                      className={
                        isPublished
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onTogglePublication}
                  className={btnSecondaryCls}
                >
                  {isPublished ? 'Set draft' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className={btnPrimaryCls}
                >
                  Edit profile
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 flex-wrap">
              <button type="button" onClick={onCopyLink} className={btnSecondaryCls}>
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
              <Link href={publicHref} target="_blank" className={btnSecondaryCls}>
                <span>Public profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button type="button" onClick={onAddProject} className={btnSecondaryCls}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add project</span>
              </button>
              <button type="button" onClick={onAddPlatform} className={btnSecondaryCls}>
                <Plus className="w-3.5 h-3.5" />
                <span>Add platform</span>
              </button>
            </div>
          </div>

          {/* Connected Platforms */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Platforms</h2>
              <button
                type="button"
                onClick={() => onNavigate('platforms')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <span className="tabular-nums">{platformsCount}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {!worker.platforms || worker.platforms.length === 0 ? (
              <div className="px-5 py-8 text-center text-[13px] text-slate-500">
                No platforms connected yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {worker.platforms.slice(0, 5).map((plat, idx) => (
                  <div
                    key={plat.id || idx}
                    className="px-5 py-3 flex items-center justify-between gap-3 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {plat.catalogPlatform?.logo ? (
                        <img
                          src={plat.catalogPlatform.logo}
                          alt={plat.name}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded object-contain border border-slate-200 bg-white p-0.5 shrink-0"
                        />
                      ) : (
                        <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="font-medium text-slate-900 truncate">
                        {plat.name}
                      </span>
                    </div>
                    <a
                      href={plat.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-500 hover:text-slate-900 truncate max-w-[200px]"
                    >
                      {plat.url.replace(/^https?:\/\//, '')}
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Recent Reviews */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent reviews</h2>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {reviewsList.length === 0 ? (
            <div className="px-5 py-10 text-center text-[13px] text-slate-500">
              No reviews yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {reviewsList.slice(0, 4).map((rev) => (
                <div key={rev.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-900 truncate">
                      {rev.author}
                    </span>
                    <span className="tabular-nums text-slate-600 shrink-0">
                      {rev.rating}.0 / 5
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 line-clamp-2">
                    {rev.comment}
                  </p>
                  <div className="text-[11px] text-slate-400 tabular-nums">{rev.date}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── PROFILE ───────────────────────────────────────────────────────────────── */

export function StudioProfileView({
  worker,
  categories,
  avatarFileInputRef,
  onAvatarFile,
  onResetAvatar,
  onSubmit,
}: {
  worker: Worker;
  categories: string[];
  avatarFileInputRef: React.RefObject<HTMLInputElement>;
  onAvatarFile: (file: File) => void;
  onResetAvatar: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  const categoryOptions = Array.from(
    new Set([...(worker.trade ? [worker.trade] : []), ...categories]),
  );

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-3xl bg-white border border-slate-200 rounded-lg divide-y divide-slate-200"
    >
      {/* Avatar */}
      <div className="p-6 flex items-center gap-5 flex-wrap">
        <img
          src={resolveAssetUrl(worker.image)}
          alt={worker.name}
          referrerPolicy="no-referrer"
          className="w-16 h-16 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
        />
        <div className="space-y-2">
          <input
            ref={avatarFileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onAvatarFile(file);
            }}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => avatarFileInputRef.current?.click()}
              className={btnSecondaryCls}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload photo</span>
            </button>
            <button
              type="button"
              onClick={onResetAvatar}
              className={btnGhostSmCls}
            >
              Reset
            </button>
          </div>
          <div className="text-xs text-slate-400">PNG, JPG, WebP · max 5MB</div>
        </div>
      </div>

      {/* Identity */}
      <div className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Identity</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls} htmlFor="input-full-name">
              Full name
            </label>
            <input
              id="input-full-name"
              name="name"
              type="text"
              className={inputCls}
              defaultValue={worker.name}
              required
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="select-primary-trade">
              Discipline
            </label>
            <select
              id="select-primary-trade"
              name="trade"
              className={selectCls}
              defaultValue={worker.trade}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="input-craft-title">
              Title / Headline
            </label>
            <input
              id="input-craft-title"
              name="craftTitle"
              type="text"
              className={inputCls}
              defaultValue={worker.craftTitle}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-location">
              Location
            </label>
            <input
              id="input-location"
              name="location"
              type="text"
              className={inputCls}
              defaultValue={worker.location}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-languages">
              Language
            </label>
            <input
              id="input-languages"
              name="language"
              type="text"
              className={inputCls}
              defaultValue={worker.language || 'English'}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-hourly-rate">
              Hourly rate ($)
            </label>
            <input
              id="input-hourly-rate"
              name="hourlyRate"
              type="number"
              min={0}
              className={`${inputCls} tabular-nums`}
              defaultValue={worker.hourlyRate ?? 85}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-experience-years">
              Experience (years)
            </label>
            <input
              id="input-experience-years"
              name="experienceYears"
              type="number"
              min={0}
              className={`${inputCls} tabular-nums`}
              defaultValue={worker.experienceYears ?? 5}
            />
          </div>
        </div>
      </div>

      {/* Availability */}
      <div className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Availability</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls} htmlFor="select-availability">
              Capacity
            </label>
            <select
              id="select-availability"
              name="availability"
              className={selectCls}
              defaultValue={worker.availability || 'Available Today'}
            >
              <option value="Available Today">Available Today</option>
              <option value="Taking Commissions">Taking Commissions</option>
              <option value="Booked 2-4 Weeks">Booked 2-4 Weeks</option>
              <option value="Waitlist Only">Waitlist Only</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="select-work-preference">
              Work model
            </label>
            <select
              id="select-work-preference"
              name="workPreference"
              className={selectCls}
              defaultValue={worker.workPreference || 'Remote Worldwide'}
            >
              <option value="Remote Worldwide">Remote Worldwide</option>
              <option value="Hybrid (Atelier & Remote)">Hybrid</option>
              <option value="On-Site Production">On-Site</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="select-response-time">
              Response time
            </label>
            <select
              id="select-response-time"
              name="responseTime"
              className={selectCls}
              defaultValue={worker.responseTime || 'Within 2 Hours'}
            >
              <option value="Within 2 Hours">Within 2 Hours</option>
              <option value="Same Day">Same Day</option>
              <option value="Within 24-48 Hours">Within 24-48 Hours</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Contact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls} htmlFor="input-email">
              Email
            </label>
            <input
              id="input-email"
              name="email"
              type="email"
              className={inputCls}
              defaultValue={worker.email || ''}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-phone">
              Phone
            </label>
            <input
              id="input-phone"
              name="phone"
              type="text"
              className={inputCls}
              defaultValue={worker.phone || ''}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="input-website">
              Website
            </label>
            <input
              id="input-website"
              name="website"
              type="url"
              className={inputCls}
              defaultValue={worker.website || ''}
              placeholder="https://"
            />
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Bio</h2>
        <div>
          <label className={labelCls} htmlFor="input-short-bio">
            Short bio
          </label>
          <textarea
            id="input-short-bio"
            name="bio"
            rows={2}
            className={textareaCls}
            defaultValue={worker.bio || ''}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="input-about-detailed">
            About
          </label>
          <textarea
            id="input-about-detailed"
            name="about"
            rows={4}
            className={textareaCls}
            defaultValue={worker.about || ''}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="input-guarantee">
            Working note
          </label>
          <input
            id="input-guarantee"
            name="guarantee"
            type="text"
            className={inputCls}
            defaultValue={worker.guarantee || ''}
          />
        </div>
      </div>

      <div className="px-6 py-4 bg-slate-50 flex items-center justify-end">
        <button type="submit" className={btnPrimaryCls}>
          Save profile
        </button>
      </div>
    </form>
  );
}

/* ─── PLATFORMS ─────────────────────────────────────────────────────────────── */

export function StudioPlatformsView({
  worker,
  platformCatalog,
  copiedPlatformUrl,
  onCopyUrl,
  onAddPlatform,
  onEditPlatform,
  onDeletePlatform,
}: {
  worker: Worker;
  platformCatalog: PlatformCatalog[];
  copiedPlatformUrl: string | null;
  onCopyUrl: (url: string) => void;
  onAddPlatform: (catalogPlatformId?: string) => void;
  onEditPlatform: (index: number) => void;
  onDeletePlatform: (index: number) => void;
}) {
  const connected = worker.platforms || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500 tabular-nums">
          {connected.length} connected
        </div>
        <button
          type="button"
          onClick={() => onAddPlatform()}
          className={btnPrimaryCls}
        >
          <Plus className="w-4 h-4" />
          <span>Add platform</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {connected.length === 0 ? (
          <div className="py-14 px-4 text-center">
            <p className="text-sm font-medium text-slate-900">
              No platforms connected
            </p>
            <button
              type="button"
              onClick={() => onAddPlatform()}
              className={`${btnSecondaryCls} mt-4`}
            >
              <Plus className="w-4 h-4" />
              <span>Connect platform</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3 font-medium">Platform</th>
                  <th className="py-3 px-3 font-medium">URL</th>
                  <th className="py-3 px-3 font-medium">Label</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {connected.map((p, idx) => (
                  <tr key={p.id || idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 pl-5 pr-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        {p.catalogPlatform?.logo ? (
                          <img
                            src={p.catalogPlatform.logo}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 rounded border border-slate-200 bg-white object-contain p-0.5 shrink-0"
                          />
                        ) : (
                          <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className="font-medium text-slate-900">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-[280px]">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:text-slate-900 truncate block"
                      >
                        {p.url}
                      </a>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                      {p.badge || '—'}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onCopyUrl(p.url)}
                          className={btnGhostSmCls}
                          title="Copy URL"
                        >
                          {copiedPlatformUrl === p.url ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditPlatform(idx)}
                          className={btnGhostSmCls}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePlatform(idx)}
                          className={btnDangerSmCls}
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

      {platformCatalog.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-500">Available catalog</div>
          <div className="flex flex-wrap gap-2">
            {platformCatalog.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onAddPlatform(item.id)}
                className="inline-flex items-center gap-2 h-9 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
              >
                <img
                  src={item.logo}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-contain"
                />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── PORTFOLIO ─────────────────────────────────────────────────────────────── */

export function StudioPortfolioView({
  worker,
  onAddProject,
  onEditProject,
  onDeleteProject,
}: {
  worker: Worker;
  onAddProject: () => void;
  onEditProject: (index: number) => void;
  onDeleteProject: (index: number) => void;
}) {
  const projects = worker.portfolio || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500 tabular-nums">
          {projects.length} projects
        </div>
        <button type="button" onClick={onAddProject} className={btnPrimaryCls}>
          <Plus className="w-4 h-4" />
          <span>Add project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg py-16 px-4 text-center">
          <p className="text-sm font-medium text-slate-900">No portfolio projects yet</p>
          <button
            type="button"
            onClick={onAddProject}
            className={`${btnSecondaryCls} mt-4`}
          >
            <Plus className="w-4 h-4" />
            <span>Add first project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p, idx) => (
            <div
              key={p.id || idx}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center">
                {p.image ? (
                  <img
                    src={resolveAssetUrl(p.image)}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Briefcase className="w-6 h-6 text-slate-300" />
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <div className="text-xs text-slate-500 tabular-nums">
                  {p.category}
                  {p.year ? ` · ${p.year}` : ''}
                </div>
                <h3 className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
                  {p.title}
                </h3>
                {p.description && (
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {p.description}
                  </p>
                )}
                <div className="mt-auto pt-3 flex items-center justify-end gap-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onEditProject(idx)}
                    className={btnGhostSmCls}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(idx)}
                    className={btnDangerSmCls}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── SKILLS ────────────────────────────────────────────────────────────────── */

export function StudioSkillsView({
  worker,
  newSkillInput,
  setNewSkillInput,
  onAddSkill,
  onRemoveSkill,
}: {
  worker: Worker;
  newSkillInput: string;
  setNewSkillInput: (v: string) => void;
  onAddSkill: (skill?: string) => void;
  onRemoveSkill: (idx: number) => void;
}) {
  const skills = worker.skills || [];

  return (
    <div className="max-w-3xl bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
      <div className="p-6 space-y-3">
        <label className={labelCls} htmlFor="input-new-skill">
          Add skill
        </label>
        <div className="flex items-center gap-2">
          <input
            id="input-new-skill"
            type="text"
            className={inputCls}
            value={newSkillInput}
            onChange={(e) => setNewSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAddSkill();
              }
            }}
            placeholder="e.g. TypeScript, Brand Identity"
          />
          <button
            type="button"
            onClick={() => onAddSkill()}
            className={btnPrimaryCls}
          >
            Add
          </button>
        </div>
      </div>

      <div className="p-6 space-y-3">
        <div className="text-xs font-medium text-slate-500 tabular-nums">
          Your skills ({skills.length})
        </div>
        {skills.length === 0 ? (
          <div className="text-[13px] text-slate-500">No skills added yet.</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="inline-flex items-center gap-1.5 h-8 pl-3 pr-2 rounded-md border border-slate-200 bg-slate-50 text-[13px] text-slate-800"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => onRemoveSkill(idx)}
                  aria-label={`Remove ${skill}`}
                  className="p-0.5 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-6 space-y-3">
        <div className="text-xs font-medium text-slate-500">Suggested</div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => onAddSkill(skill)}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3 text-slate-400" />
              <span>{skill}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── EXPERIENCE ────────────────────────────────────────────────────────────── */

export function StudioExperienceView({
  worker,
  onAddExp,
  onEditExp,
  onDeleteExp,
}: {
  worker: Worker;
  onAddExp: () => void;
  onEditExp: (index: number) => void;
  onDeleteExp: (index: number) => void;
}) {
  const entries = worker.experience || [];

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500 tabular-nums">
          {entries.length} entries
        </div>
        <button type="button" onClick={onAddExp} className={btnPrimaryCls}>
          <Plus className="w-4 h-4" />
          <span>Add experience</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {entries.length === 0 ? (
          <div className="py-14 px-4 text-center">
            <p className="text-sm font-medium text-slate-900">
              No experience entries yet
            </p>
            <button type="button" onClick={onAddExp} className={`${btnSecondaryCls} mt-4`}>
              <Plus className="w-4 h-4" />
              <span>Add experience</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {entries.map((exp, idx) => (
              <div
                key={exp.id || idx}
                className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900">{exp.role}</div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {exp.company} · {exp.period}
                  </div>
                  {exp.description && (
                    <p className="mt-2 text-[13px] text-slate-600 leading-relaxed">
                      {exp.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditExp(idx)}
                    className={btnGhostSmCls}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExp(idx)}
                    className={btnDangerSmCls}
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
  );
}

/* ─── REVIEWS ───────────────────────────────────────────────────────────────── */

export function StudioReviewsView({
  worker,
  reviewsList,
}: {
  worker: Worker;
  reviewsList: Review[];
}) {
  return (
    <div className="space-y-5 max-w-3xl">
      <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Average rating</div>
          <div className="mt-1.5 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {(worker.rating ?? 5).toFixed(2)}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total reviews</div>
          <div className="mt-1.5 text-[28px] leading-none font-semibold text-slate-900 tabular-nums">
            {reviewsList.length || worker.reviewsCount || 0}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {reviewsList.length === 0 ? (
          <div className="py-14 px-4 text-center text-sm text-slate-500">
            No reviews yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="p-5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-slate-900">{rev.author}</div>
                  <div className="text-xs text-slate-600 tabular-nums">
                    {rev.rating}.0 / 5
                  </div>
                </div>
                {rev.title && (
                  <div className="text-[13px] font-medium text-slate-800">
                    {rev.title}
                  </div>
                )}
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  {rev.comment}
                </p>
                <div className="text-xs text-slate-400 tabular-nums pt-0.5">
                  {rev.date}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── SETTINGS ──────────────────────────────────────────────────────────────── */

export function StudioSettingsView({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  passwordLoading,
  onPasswordSubmit,
  onResetProfile,
  onSignOut,
}: {
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  passwordLoading: boolean;
  onPasswordSubmit: (e: React.FormEvent) => void;
  onResetProfile: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="max-w-2xl space-y-6">
      <form
        onSubmit={onPasswordSubmit}
        className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200"
      >
        <div className="p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Change password</h2>
          <div>
            <label className={labelCls} htmlFor="input-current-pass">
              Current password
            </label>
            <input
              id="input-current-pass"
              type="password"
              className={inputCls}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls} htmlFor="input-new-pass">
                New password
              </label>
              <input
                id="input-new-pass"
                type="password"
                className={inputCls}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="input-confirm-pass">
                Confirm password
              </label>
              <input
                id="input-confirm-pass"
                type="password"
                className={inputCls}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                required
              />
            </div>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 flex justify-end">
          <button
            type="submit"
            disabled={passwordLoading}
            className={btnPrimaryCls}
          >
            {passwordLoading ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg p-6 flex items-center justify-between gap-4 flex-wrap">
        <div className="text-sm font-medium text-slate-900">Account actions</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-reset-demo-profile"
            onClick={onResetProfile}
            className={btnSecondaryCls}
          >
            Reload profile
          </button>
          <button
            type="button"
            id="btn-danger-logout"
            onClick={onSignOut}
            className="inline-flex items-center justify-center h-9 px-3.5 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-[13px] font-medium transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
