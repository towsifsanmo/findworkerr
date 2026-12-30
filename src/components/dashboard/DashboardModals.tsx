'use client';

import React, { useEffect } from 'react';
import { X, Upload, Briefcase } from 'lucide-react';
import type { PlatformCatalog } from '@/types';
import {
  inputCls,
  textareaCls,
  selectCls,
  labelCls,
  btnPrimaryCls,
  btnSecondaryCls,
} from '@/components/admin/admin-types';

function ModalFrame({
  title,
  maxWidth = 'max-w-xl',
  onClose,
  footer,
  children,
}: {
  title: string;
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
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <h3 className="text-[15px] font-semibold text-slate-900 truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 -mr-1.5 rounded-md text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── 1. PROJECT MODAL ──────────────────────────────────────────────────────── */

export interface ProjectFormState {
  title: string;
  category: string;
  year: string;
  image: string;
  description: string;
  tags: string;
}

export function ProjectModal({
  isEditing,
  form,
  setForm,
  fileInputRef,
  onSelectFile,
  onSubmit,
  onClose,
}: {
  isEditing: boolean;
  form: ProjectFormState;
  setForm: React.Dispatch<React.SetStateAction<ProjectFormState>>;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onSelectFile: (file: File) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={isEditing ? 'Edit project' : 'Add project'}
      maxWidth="max-w-xl"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button type="submit" form="studio-project-form" className={btnPrimaryCls}>
            {isEditing ? 'Save changes' : 'Add project'}
          </button>
        </>
      }
    >
      <form id="studio-project-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            className={inputCls}
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Fintech Dashboard Redesign"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Category</label>
            <input
              type="text"
              className={inputCls}
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              placeholder="Web Development"
            />
          </div>
          <div>
            <label className={labelCls}>Year</label>
            <input
              type="text"
              className={`${inputCls} tabular-nums`}
              value={form.year}
              onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
              placeholder="2026"
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Image</label>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-20 h-14 rounded-md border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center shrink-0">
              {form.image ? (
                <img
                  src={form.image}
                  alt="Project preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Briefcase className="w-4 h-4 text-slate-300" />
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onSelectFile(file);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={btnSecondaryCls}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
          </div>
          <input
            type="text"
            className={inputCls}
            value={form.image}
            onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
            placeholder="Or paste image URL"
          />
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows={3}
            className={textareaCls}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Brief project summary and outcome"
          />
        </div>

        <div>
          <label className={labelCls}>Tags (comma separated)</label>
          <input
            type="text"
            className={inputCls}
            value={form.tags}
            onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
            placeholder="React, Figma, Design System"
          />
        </div>
      </form>
    </ModalFrame>
  );
}

/* ─── 2. EXPERIENCE MODAL ───────────────────────────────────────────────────── */

export interface ExperienceFormState {
  role: string;
  company: string;
  period: string;
  description: string;
}

export function ExperienceModal({
  isEditing,
  form,
  setForm,
  onSubmit,
  onClose,
}: {
  isEditing: boolean;
  form: ExperienceFormState;
  setForm: React.Dispatch<React.SetStateAction<ExperienceFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={isEditing ? 'Edit experience' : 'Add experience'}
      maxWidth="max-w-lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button type="submit" form="studio-exp-form" className={btnPrimaryCls}>
            {isEditing ? 'Save changes' : 'Add entry'}
          </button>
        </>
      }
    >
      <form id="studio-exp-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Role</label>
          <input
            type="text"
            className={inputCls}
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            placeholder="e.g. Senior Product Designer"
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Company</label>
            <input
              type="text"
              className={inputCls}
              value={form.company}
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
              placeholder="Acme Studio"
              required
            />
          </div>
          <div>
            <label className={labelCls}>Period</label>
            <input
              type="text"
              className={inputCls}
              value={form.period}
              onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))}
              placeholder="2022 – Present"
              required
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows={3}
            className={textareaCls}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Key responsibilities and impact"
          />
        </div>
      </form>
    </ModalFrame>
  );
}

/* ─── 3. PLATFORM MODAL ─────────────────────────────────────────────────────── */

export interface PlatformLinkFormState {
  catalogPlatformId: string;
  url: string;
  badge: string;
  actionText: string;
}

export function PlatformModal({
  isEditing,
  form,
  setForm,
  platformCatalog,
  onSubmit,
  onClose,
}: {
  isEditing: boolean;
  form: PlatformLinkFormState;
  setForm: React.Dispatch<React.SetStateAction<PlatformLinkFormState>>;
  platformCatalog: PlatformCatalog[];
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={isEditing ? 'Edit platform link' : 'Connect platform'}
      maxWidth="max-w-lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btnSecondaryCls}>
            Cancel
          </button>
          <button type="submit" form="studio-platform-form" className={btnPrimaryCls}>
            {isEditing ? 'Save changes' : 'Connect'}
          </button>
        </>
      }
    >
      <form id="studio-platform-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Platform</label>
          <select
            className={selectCls}
            value={form.catalogPlatformId}
            onChange={(e) =>
              setForm((p) => ({ ...p, catalogPlatformId: e.target.value }))
            }
            required
          >
            <option value="">Select platform...</option>
            {platformCatalog.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Profile URL</label>
          <input
            type="url"
            className={inputCls}
            value={form.url}
            onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
            placeholder="https://"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Label (optional)</label>
            <input
              type="text"
              className={inputCls}
              value={form.badge}
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
              placeholder="Verified Profile"
            />
          </div>
          <div>
            <label className={labelCls}>Button text (optional)</label>
            <input
              type="text"
              className={inputCls}
              value={form.actionText}
              onChange={(e) => setForm((p) => ({ ...p, actionText: e.target.value }))}
              placeholder="Visit Profile"
            />
          </div>
        </div>
      </form>
    </ModalFrame>
  );
}
